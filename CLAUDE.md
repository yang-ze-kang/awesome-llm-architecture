# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

「LLM 架构演进图鉴」是一个 VitePress 静态站点，系统整理主流大语言模型（Qwen、DeepSeek、字节 Seed、Kimi、ChatGPT、Claude、MiniMax、Gemini、Llama 等）的架构细节、版本演变与训练方式。内容主要为中文，部分字段有英文平行文本（`*En` 后缀）。闭源模型仅收录官方确认或广泛认可的公开信息，未知字段标注 `unknown`。

## 常用命令

```bash
npm ci
npm run docs:dev       # 本地预览 http://localhost:5173
npm run docs:build     # 构建静态站点到 docs/.vitepress/dist
npm run docs:preview   # 预览已构建产物
npm run validate       # 校验 schema、URL/日期/重复项及数据与页面/侧边栏映射
```

改动任何 `data/models/*.json` 后先跑 `npm run validate`，再 `npm run docs:build` 确认站点能构建。

自动更新脚本（需 `ANTHROPIC_API_KEY`）：

```bash
pip install -r scripts/requirements.txt
python scripts/update_models.py --vendor qwen --dry-run   # 单厂商，只打印不写文件
python scripts/update_models.py                           # 全部厂商，写回文件
```

## 架构

数据与展示分离，`data/models/*.json` 是**单一事实来源**，站点在构建时读取它渲染。

**数据层** — `data/models/<vendor>.json`，每厂商一个文件，结构由 `data/schema.json`（JSON Schema draft-07）约束。顶层含 `vendor`/`vendorZh`/`org`/`openness`/`lastReviewed`/`versions[]`；每个 version 含 `params`、`architecture`（attention/tokenizer/ffn/moe/context/posEmbed 等）、`training`、`capabilities`、`sources`。

**数据加载** — `docs/.vitepress/models.data.ts` 是 VitePress 的 build-time data loader（普通 loader，非 `createContentLoader`）。它读取所有 `data/models/*.json`，给每个对象注入一个 `slug`（= 去掉 `.json` 的文件名），导出 `data` 数组。`watch` 了 json 文件，dev 模式下改数据会热更新。

**展示层** — `docs/.vitepress/theme/` 下的 Vue 组件通过 `import { data } from '../models.data'` 拿到全部厂商数据。`OverviewTable` 展示总览，`VersionTimeline`/`ArchTable` 展示版本数据，`ArchitectureDiagram`/`EvolutionMap` 从 `model-guides.ts` 渲染学习型架构图与演化图。组件接受一个 `vendor` prop。**关键约束：markdown 里的 `vendor="qwen"` 必须等于 json 文件名（slug），且新增厂商时要同步补充 `model-guides.ts`。**

**页面层** — `docs/models/<vendor>.md` 是薄壳，主要就是嵌入上述组件；`docs/index.md`（首页总表）、`docs/concepts.md`（术语表）。

## 新增一个厂商模型

需要四处同步（否则页面渲染不出、缺少架构图或侧边栏缺项）：

1. `data/models/<vendor>.json` — 按 schema 建文件，`<vendor>` 即 slug。
2. `docs/models/<vendor>.md` — 建详情页，组件的 `vendor` prop 用同一个 slug。
3. `docs/.vitepress/config.mts` — 在 `vendorSidebar` 加侧边栏条目。
4. `docs/.vitepress/theme/model-guides.ts` — 补充架构导读与演化路线配置。

注意：仓库里可能存在已加数据但尚未在 sidebar/详情页登记的 json（如 `gemini.json`、`llama.json`）。加页面前先核对三处是否齐全。

## CI

- `.github/workflows/deploy.yml` — push 到 `main` 时构建并部署到 GitHub Pages。用 `DOCS_BASE=/${repo-name}/` 设置 VitePress `base` 路径。
- `.github/workflows/update-models.yml` — 每天 UTC 03:17 跑 `update_models.py`，检索到变化时开 PR（分支 `auto/model-update`），**需人工审核合并**，避免模型幻觉直接进站点。

## 数据准确性约定

- 开源模型架构信息来自官方论文/模型卡，`sources` 附真实可访问的链接。
- 闭源模型未公开的字段填 `unknown` 或省略，绝不臆造参数量与架构细节。
- `update_models.py` 的 system prompt 已编码这些规则；改脚本时保持一致。
