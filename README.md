

# LLM Architecture Field Guide · LLM 架构演进图鉴

[![Website](https://img.shields.io/badge/Website-Read_Online-3c8772?style=for-the-badge&logo=githubpages&logoColor=white)](https://yang-ze-kang.github.io/awesome-llm-architecture/)

🌐 **Website:** [yang-ze-kang.github.io/awesome-llm-architecture](https://yang-ze-kang.github.io/awesome-llm-architecture/)

**English (default)** · [简体中文](#简体中文)

A visual, research-oriented guide to the architectures and evolution of mainstream large language models, including Qwen, DeepSeek, Seed, Kimi, GPT, Claude, Gemini, Llama, Mistral, MiniMax, GLM, and Grok.

Each model page combines architecture diagrams, evolution maps, mechanism-level explanations, design trade-offs, parameter comparisons, and research takeaways. Closed models include only publicly confirmed information; undisclosed internals are explicitly marked as `unknown` rather than inferred from rumors.

## What You Will Learn

- How attention evolved from MHA to GQA, MLA, linear attention, and sparse attention.
- How Dense and MoE models trade off capacity, active compute, memory, and communication.
- How RoPE, MRoPE, partial RoPE, and iRoPE support long-context and multimodal models.
- How architecture, pre-training, post-training, reasoning RL, and agent systems differ.
- How major model families evolved and why certain designs were adopted or abandoned.
- How to design controlled experiments for researching new model architectures.

## Included Learning Resources

- **Model architecture diagrams** — input representation, attention, FFN/MoE, position encoding, post-training, and system capabilities.
- **Architecture evolution maps** — the major structural changes between model generations.
- **Detailed model guides** — mechanism breakdowns, trade-offs, limitations, and research implications.
- **[Architecture Research Guide](https://yang-ze-kang.github.io/awesome-llm-architecture/research-guide)** — a five-layer research framework, cost analysis, and experiment matrix.
- **[Architecture Glossary](https://yang-ze-kang.github.io/awesome-llm-architecture/concepts)** — GQA, MLA, MoE, DSA, DeltaNet, MRoPE, MTP, test-time compute, and more.

## Model Families

| Open / Open-weight | Partially open | Closed, public information only |
| --- | --- | --- |
| Qwen, DeepSeek, Llama, Mistral | Seed, Kimi, MiniMax, GLM, Grok | GPT / ChatGPT, Claude, Gemini |

## Project Structure

```text
data/
  schema.json           # JSON Schema for model data
  models/<vendor>.json  # One source-of-truth file per model family
docs/
  index.md              # Homepage and overview comparison
  research-guide.md     # Research workflow, cost model, experiment matrix
  concepts.md           # Architecture glossary
  models/<vendor>.md    # Detailed model guides
  .vitepress/           # Site config, data loader, diagrams, and theme
scripts/
  update_models.py      # Automated model-data update workflow
  validate-data.mjs     # Schema, URL, date, duplicate, and page-map checks
.github/workflows/
  deploy.yml            # Build and deploy to GitHub Pages
  update-models.yml     # Daily update and pull-request workflow
```

## Local Development

Requirements: Node.js 20 or later.

```bash
npm ci
npm run docs:dev      # Local preview: http://localhost:5173
npm run validate      # Validate data, URLs, dates, pages, and guide mappings
npm run docs:build    # Build the static site
npm run docs:preview  # Preview the production build
```

## Deploying to GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings → Pages → Build and deployment**.
3. Select **GitHub Actions** as the source.
4. Push to `main`; `.github/workflows/deploy.yml` will validate, build, and deploy the site.

The workflow automatically sets the VitePress base path from the repository name. For a custom domain or a root `<username>.github.io` repository, set `base` to `/` in `docs/.vitepress/config.mts`.

## Automated Model Updates

The daily workflow uses Claude with web search to check official blogs, papers, model cards, and documentation for new releases or corrections. Changes are submitted as a pull request and must be reviewed by a human before merging.

Configure the repository secret:

```text
ANTHROPIC_API_KEY
```

To test one model family locally:

```bash
pip install -r scripts/requirements.txt
export ANTHROPIC_API_KEY=sk-ant-...
python scripts/update_models.py --vendor qwen --dry-run
```

## Contributing

To add a model family:

1. Add `data/models/<vendor>.json` following `data/schema.json`.
2. Add `docs/models/<vendor>.md` with the same vendor slug.
3. Add the model to `vendorSidebar` in `docs/.vitepress/config.mts`.
4. Add its architecture and evolution guide to `docs/.vitepress/theme/model-guides.ts`.
5. Run `npm run validate` and `npm run docs:build`.

Corrections and additional primary sources are welcome through pull requests.

## Data Accuracy

- Open models are documented from official papers, technical reports, model cards, and weight configurations.
- Closed models include only officially confirmed or clearly public information.
- Undisclosed parameters and architecture details remain `unknown`.
- Product capabilities, post-training methods, and agent scaffolding are not presented as internal Transformer architecture.
- Automated updates always require human review before merging.

---

<details>
<summary id="简体中文"><strong>简体中文</strong></summary>

## LLM 架构演进图鉴

这是一个面向学习与研究的大语言模型架构图鉴，系统整理 Qwen、DeepSeek、Seed、Kimi、GPT、Claude、Gemini、Llama、Mistral、MiniMax、GLM、Grok 等主流模型的架构细节与演化过程。

每个模型页面都包含架构图、演化路线图、核心机制拆解、设计取舍、参数对比和研究启发。闭源模型只记录公开确认的信息；未披露的内部结构明确标记为 `unknown`，不会使用传闻补全。

### 可以学到什么

- Attention 如何从 MHA 演进到 GQA、MLA、线性注意力和稀疏注意力。
- Dense 与 MoE 如何权衡模型容量、激活计算、显存和通信。
- RoPE、MRoPE、partial RoPE、iRoPE 如何支持长上下文和多模态。
- 如何区分模型架构、预训练、后训练、推理强化学习与 Agent 系统。
- 各主要模型系列的结构演化，以及某些设计为何被采用或放弃。
- 如何为新的模型架构设计控制变量实验。

### 学习资源

- **模型架构图** — 输入表示、Attention、FFN/MoE、位置编码、后训练和系统能力。
- **架构演化路线图** — 展示各代模型之间最重要的结构变化。
- **模型详细导读** — 核心机制、设计取舍、局限和研究启发。
- **[架构研究指南](https://yang-ze-kang.github.io/awesome-llm-architecture/research-guide)** — 五层研究框架、成本拆解和实验矩阵。
- **[架构术语表](https://yang-ze-kang.github.io/awesome-llm-architecture/concepts)** — GQA、MLA、MoE、DSA、DeltaNet、MRoPE、MTP、test-time compute 等概念。

### 覆盖模型

| 开源 / 开放权重 | 部分开放 | 闭源（仅公开信息） |
| --- | --- | --- |
| Qwen、DeepSeek、Llama、Mistral | Seed、Kimi、MiniMax、GLM、Grok | GPT / ChatGPT、Claude、Gemini |

### 项目结构

```text
data/
  schema.json           # 模型数据 JSON Schema
  models/<vendor>.json  # 每个模型系列一个单一事实来源
docs/
  index.md              # 首页与总览对比
  research-guide.md     # 研究流程、成本模型与实验矩阵
  concepts.md           # 架构术语表
  models/<vendor>.md    # 模型详细导读
  .vitepress/           # 网站配置、数据加载、图解与主题
scripts/
  update_models.py      # 模型数据自动更新
  validate-data.mjs     # Schema、URL、日期、重复项和页面映射校验
.github/workflows/
  deploy.yml            # 构建并部署到 GitHub Pages
  update-models.yml     # 每日更新并创建 PR
```

### 本地开发

需要 Node.js 20 或更高版本。

```bash
npm ci
npm run docs:dev      # 本地预览：http://localhost:5173
npm run validate      # 校验数据、URL、日期、页面与图解映射
npm run docs:build    # 构建静态站点
npm run docs:preview  # 预览生产构建
```

### 部署到 GitHub Pages

1. 将仓库推送到 GitHub。
2. 打开 **Settings → Pages → Build and deployment**。
3. Source 选择 **GitHub Actions**。
4. push 到 `main`，`.github/workflows/deploy.yml` 会自动校验、构建并部署。

工作流会根据仓库名自动设置 VitePress base 路径。使用自定义域名或根目录 `<username>.github.io` 仓库时，需要在 `docs/.vitepress/config.mts` 中把 `base` 设置为 `/`。

### 每日自动更新

每日工作流会使用 Claude 和联网检索检查官方博客、论文、模型卡和文档，寻找新版本或数据修订。检测到变化后只创建 PR，必须经过人工审核才能合并。

配置仓库 Secret：

```text
ANTHROPIC_API_KEY
```

本地测试单个厂商：

```bash
pip install -r scripts/requirements.txt
export ANTHROPIC_API_KEY=sk-ant-...
python scripts/update_models.py --vendor qwen --dry-run
```

### 贡献方式

新增模型系列需要：

1. 按照 `data/schema.json` 添加 `data/models/<vendor>.json`。
2. 使用相同 slug 添加 `docs/models/<vendor>.md`。
3. 在 `docs/.vitepress/config.mts` 的 `vendorSidebar` 中添加模型。
4. 在 `docs/.vitepress/theme/model-guides.ts` 中添加架构图和演化图配置。
5. 运行 `npm run validate` 和 `npm run docs:build`。

欢迎通过 PR 修正数据或补充一手来源。

### 数据准确性

- 开源模型优先使用官方论文、技术报告、模型卡和权重配置。
- 闭源模型只收录官方确认或明确公开的信息。
- 未公开的参数量和架构细节保持 `unknown`。
- 不会把产品能力、后训练方法或 Agent scaffold 描述为 Transformer 内部架构。
- 自动更新必须经过人工审核后才能合并。

</details>
