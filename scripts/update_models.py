#!/usr/bin/env python3
"""每日自动更新脚本：借助 Claude 联网检索各厂商 LLM 是否有新版本发布，
并把核心变化增量合并进 data/models/<vendor>.json。

用法:
    python scripts/update_models.py               # 更新全部厂商，写回文件
    python scripts/update_models.py --dry-run     # 只打印结果，不写文件
    python scripts/update_models.py --vendor qwen # 只更新指定厂商

需要环境变量 ANTHROPIC_API_KEY（在 GitHub 仓库 Secrets 配置）。
模型串 claude-opus-4-8、web_search_20260209、adaptive thinking 均为当前 Claude API 用法。
"""
from __future__ import annotations

import argparse
import copy
import datetime
import json
import pathlib
import sys

import anthropic
import jsonschema

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "data" / "models"
SCHEMA_PATH = ROOT / "data" / "schema.json"

MODEL = "claude-opus-4-8"

SYSTEM_PROMPT = """\
你是一个专门维护「LLM 架构演进图鉴」数据库的助手。你的任务是核对某个厂商/模型系列
是否有**已知的、公开发布**的新版本或对现有版本的公开信息修订，并输出合并后的完整 JSON。

规则：
- 只依据公开可查证的信息（官方博客、论文、模型卡、官方文档）。闭源模型只填公开确认的字段；
  未知字段用 "unknown" 或直接省略，绝不臆造参数量、架构细节或训练方式。
- 保留传入的已有版本条目，仅在确有新版本或公开信息更正时增改。
- 每个版本尽量补齐 architecture（attention / tokenizer / ffn / moe / context / posEmbed）、
  params（total / active）、training、capabilities、sources。
- sources 必须是真实可访问的公开链接。
- 输出必须是符合给定 schema 的单个 JSON 对象，不要包含任何解释性文字。
用 web_search 工具确认最新发布情况后再作答。"""


def build_schema_for_output(schema: dict) -> dict:
    """把 draft-07 schema 转成 output_config.format 可用的形式：
    结构化输出要求每个 object 带 additionalProperties: false。"""
    s = copy.deepcopy(schema)
    s.pop("$schema", None)
    s.pop("title", None)

    def enforce(node: object) -> None:
        if isinstance(node, dict):
            if node.get("type") == "object" and "additionalProperties" not in node:
                node["additionalProperties"] = False
            for v in node.values():
                enforce(v)
        elif isinstance(node, list):
            for v in node:
                enforce(v)

    enforce(s)
    return s


def update_vendor(client: anthropic.Anthropic, path: pathlib.Path,
                  schema: dict, output_schema: dict) -> dict | None:
    current = json.loads(path.read_text(encoding="utf-8"))
    prompt = (
        f"这是厂商 {current['vendor']} ({current['vendorZh']}) 当前的数据。"
        f"请联网核对是否有新版本或需要更正的公开信息，并返回合并后的完整 JSON。\n\n"
        f"```json\n{json.dumps(current, ensure_ascii=False, indent=2)}\n```"
    )

    # 大 max_tokens + 联网检索 → 用 streaming 避免 HTTP 超时。
    with client.messages.stream(
        model=MODEL,
        max_tokens=32000,
        thinking={"type": "adaptive"},
        output_config={
            "effort": "high",
            "format": {"type": "json_schema", "schema": output_schema},
        },
        tools=[{"type": "web_search_20260209", "name": "web_search", "max_uses": 8}],
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        response = stream.get_final_message()

    if response.stop_reason == "refusal":
        cat = response.stop_details.category if response.stop_details else "unknown"
        print(f"  ⚠️  {path.name}: 请求被安全策略拒绝 (category={cat})，跳过。", file=sys.stderr)
        return None

    # output_config.format 保证首个 text block 是合法 JSON。
    text = next((b.text for b in response.content if b.type == "text"), None)
    if not text:
        print(f"  ⚠️  {path.name}: 未返回文本内容，跳过。", file=sys.stderr)
        return None

    data = json.loads(text)
    jsonschema.validate(data, schema)
    data["lastReviewed"] = datetime.date.today().isoformat()
    return data


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="只打印，不写文件")
    ap.add_argument("--vendor", help="只更新指定厂商 (文件名，不含 .json)")
    args = ap.parse_args()

    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    output_schema = build_schema_for_output(schema)
    client = anthropic.Anthropic()

    paths = sorted(MODELS_DIR.glob("*.json"))
    if args.vendor:
        paths = [p for p in paths if p.stem == args.vendor]
        if not paths:
            print(f"未找到厂商: {args.vendor}", file=sys.stderr)
            return 1

    changed = 0
    for path in paths:
        print(f"更新 {path.name} ...", file=sys.stderr)
        try:
            data = update_vendor(client, path, schema, output_schema)
        except (anthropic.APIError, jsonschema.ValidationError, json.JSONDecodeError) as e:
            print(f"  ⚠️  {path.name}: 处理失败 ({type(e).__name__}: {e})，跳过。", file=sys.stderr)
            continue
        if data is None:
            continue

        old_text = path.read_text(encoding="utf-8")
        new_text = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
        # 忽略仅 lastReviewed 变化：比较去掉该字段后的内容。
        old_cmp = json.loads(old_text)
        old_cmp.pop("lastReviewed", None)
        new_cmp = copy.deepcopy(data)
        new_cmp.pop("lastReviewed", None)
        if old_cmp == new_cmp:
            print(f"  = {path.name}: 无实质变化。", file=sys.stderr)
            continue

        changed += 1
        if args.dry_run:
            print(f"  ~ {path.name}: 检测到变化 (dry-run，未写入):", file=sys.stderr)
            print(new_text)
        else:
            path.write_text(new_text, encoding="utf-8")
            print(f"  ✓ {path.name}: 已更新。", file=sys.stderr)

    print(f"完成，{changed} 个厂商有变化。", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
