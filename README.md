# LLM 架构演进图鉴 · Field Guide to LLM Architectures

系统总结主流大语言模型（Qwen、DeepSeek、字节 Seed、Kimi、ChatGPT、Claude、MiniMax 等）的**架构细节**（attention、tokenizer、FFN、MoE 等）、**版本演变历程**、**训练方式**，以及各版本的**参数量与核心能力进化**。每个模型页面提供架构图、演化路线、核心机制拆解、设计取舍与研究启发；闭源模型仅收录公开信息。

站点用 [VitePress](https://vitepress.dev/) 构建，部署在 GitHub Pages。数据由 GitHub Actions 每天借助 Claude（`claude-opus-4-8` + web search）联网检索是否有新模型/新版本，并以 PR 形式增量更新（人工审核后合并）。

## 目录结构

```
data/
  schema.json           # 数据结构约束 (JSON Schema)
  models/<vendor>.json  # 每个厂商一个文件（单一事实来源）
docs/
  index.md              # 首页 + 总览对比表
  concepts.md           # 架构术语表（GQA/MLA/MoE/SwiGLU/RoPE…）
  research-guide.md     # 架构研究方法、成本拆解与实验矩阵
  models/<vendor>.md    # 每厂商详情页（时间线 + 架构对比表）
  .vitepress/           # 配置、数据加载器、主题组件
scripts/
  update_models.py      # 每日自动更新脚本
  validate-data.mjs     # 本地校验数据文件
.github/workflows/
  deploy.yml            # 构建并部署到 GitHub Pages
  update-models.yml     # 每日定时更新（开 PR）
```

## 本地开发

```bash
npm ci
npm run docs:dev      # 本地预览 http://localhost:5173
npm run docs:build    # 构建静态站点
npm run validate      # 校验 schema、URL、日期、重复项，以及数据/页面/侧边栏映射
```

## 部署到 GitHub Pages（一次性配置）

1. 把仓库 push 到 GitHub。
2. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. push 到 `main` 后，`deploy.yml` 会自动构建并发布。站点地址：`https://<用户名>.github.io/<仓库名>/`。

> **base 路径**：`deploy.yml` 会用仓库名自动设置 VitePress 的 `base`（`/<仓库名>/`）。若用自定义域名或部署到 `<用户名>.github.io` 根仓库，把 `docs/.vitepress/config.mts` 里的 `base` 改成 `/`。

## 每日自动更新（一次性配置）

1. 在 [Anthropic Console](https://console.anthropic.com/) 获取 API key。
2. 仓库 **Settings → Secrets and variables → Actions → New repository secret**，名称 `ANTHROPIC_API_KEY`，值为你的 key。
3. `update-models.yml` 每天（UTC 03:17）运行 `scripts/update_models.py`，检索到变化时自动开一个 PR。**人工审核合并** —— 尤其闭源模型的公开信息，避免模型幻觉直接进站点。

也可在 **Actions** 页手动触发 `Daily model update`，或本地试跑单个厂商：

```bash
pip install -r scripts/requirements.txt
export ANTHROPIC_API_KEY=sk-ant-...
python scripts/update_models.py --vendor qwen --dry-run   # 只打印，不写文件
```

## 贡献

新增模型 = 在 `data/models/` 加一个 JSON 文件（照 `schema.json`），在 `docs/.vitepress/config.mts` 加侧边栏，在 `docs/models/` 加详情页，并在 `docs/.vitepress/theme/model-guides.ts` 补充架构图和演化图配置。修订某版本 = 直接改对应厂商 JSON。数据字段含义见 `data/schema.json`。提交前请运行 `npm run validate` 和 `npm run docs:build`。

## 数据准确性说明

- 开源模型（Qwen、DeepSeek、Kimi K2、MiniMax、Seed-OSS 等）架构信息来自官方论文/模型卡，附来源链接。
- 闭源模型（ChatGPT、Claude、部分豆包/Kimi 早期版本）多数架构参数**未公开**，站点只收录官方确认或广泛认可的公开信息，未知字段标注 `unknown`。欢迎指正与补充来源。
