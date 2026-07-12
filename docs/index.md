---
title: LLM 架构演进图鉴
---

# LLM 架构演进图鉴 <Badge type="tip" text="Field Guide to LLM Architectures" />

系统梳理主流大语言模型（LLM）的**架构细节**（attention 方式、tokenizer、FFN、MoE 等）、**版本演变历程**、**训练方式**，以及各版本的**参数量、模型大小与核心能力进化**。闭源模型仅收录公开信息。

数据由 GitHub Actions 每日借助 LLM 联网检索、增量更新（经人工审核合并）。术语解释见[架构术语表](/concepts)。

如果目标是系统学习或设计新模型，建议先阅读[架构研究指南](/research-guide)：它把模型拆成输入表示、序列混合、参数容量、训练策略和 Agent 系统五层，并给出实验矩阵。

## 总览对比

<OverviewTable />

::: tip 说明
- 「参数量」列展示各厂商**最新代表版本**的总参数量（MoE 模型附激活参数）。点击厂商名进入详情页查看完整版本时间线。
- 闭源模型（ChatGPT / Claude 等）的架构字段多为公开推测或未披露，表中以 `unknown` 或 `—` 表示。
:::

## 覆盖范围

| 开源 | 部分开源 | 闭源（仅公开信息） |
| --- | --- | --- |
| Qwen、DeepSeek、Llama（Meta）、Mistral | Seed（字节）、Kimi（月之暗面）、MiniMax、GLM（智谱）、Grok（xAI） | ChatGPT（OpenAI）、Claude（Anthropic）、Gemini（Google） |

欢迎通过 PR 补充新模型或修订数据 —— 每个厂商对应 `data/models/<vendor>.json` 一个文件。
