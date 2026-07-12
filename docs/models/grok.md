---
title: Grok 架构详解
description: 从 Grok-1 的 314B top-2 MoE/GQA 开放架构，到 Grok 3/4 的推理、检索和多 Agent 系统演化。
---

# Grok · xAI

Grok 页面必须分成两层阅读：Grok-1 有开放权重和明确配置，可以研究其 314B top-2 MoE；后续 Grok 多为闭源，公开变化集中在上下文、视觉、推理模式、实时检索、工具调用和多 Agent 系统，不能据此反推出专家数或 attention 结构。

::: warning 证据边界
下图对 Grok-1 展示网络级结构；对 Grok-2 之后只展示官方可观察的系统能力。任何“沿用 Grok-1 MoE”的说法都应标成推测。
:::

## 架构总览

<ArchitectureDiagram vendor="grok" />

## 核心机制拆解

### 1. Grok-1 的 GQA

Grok-1 有 48 个 query heads、8 个 KV heads，即每 6 个 query head 共享一组 K/V。它比完整 MHA 减少 KV cache，同时保留多组内容表示。64 层、8192 hidden size 使其成为一个宽且深的大型 decoder-only 骨干。

### 2. 8 专家 top-2 MoE

每层 FFN 有 8 个专家，每 token 选择 2 个，因此 314B 总参数不会全部参与一次前向。粗略激活参数约 79B，但实际执行还包含共享的 attention、embedding 等部分。路由让不同 token 使用不同 FFN 子网络，代价是专家并行和通信。

Grok-1 发布的是预训练 base 权重而非完整对话模型，这一点很重要：其网络结构可以研究，但产品 Grok 的指令遵循、安全和工具能力来自未开放的后训练与系统层。

### 3. 后续版本的创新为什么应画在系统层

Grok-1.5/2 增加长上下文和视觉，Grok-3 引入 Think/Big Brain，Grok-4 强化实时检索、工具和 Heavy 多 Agent。它们说明前沿模型越来越像“骨干 + 推理策略 + 工具环境 + 调度器”的系统。没有官方参数时，最严谨的图应把骨干标记为 unknown，而把可验证能力画在外层。

### 4. Multi-agent 与 MoE 不是一回事

MoE 是单次网络前向中选择参数专家；multi-agent 是运行时启动多个模型实例或角色并协调它们。Grok 4 Heavy 属于后者。两者都叫“专家/多路”，但一个发生在 token 级网络内部，一个发生在任务级系统外部。

## 架构演化主线

<EvolutionMap vendor="grok" />

| 层级 | 已公开内容 | 不应推断的内容 |
| --- | --- | --- |
| Grok-1 网络 | 64 层、GQA、8 专家 top-2、RoPE/RMSNorm | 对话版后训练配方 |
| 1.5/2 产品 | 长上下文、视觉、部分开放权重 | 未公布的层数与专家配置 |
| 3/4 推理 | Think、工具、检索、多 Agent | 是否沿用原 MoE 骨干 |
| 4.5 工作流 | 编码与知识工作能力 | 内部参数量与注意力类型 |

## 对新架构研究的启发

- 开放 base 与闭源产品之间的能力差距可用于研究后训练和系统 scaffold。
- 网络 MoE 与系统 multi-agent 应分别计算成本和收益。
- 闭源模型比较应优先使用可观察行为、上下文和 API 约束，避免传闻参数。
- 实时检索模型需要把检索质量、引用忠实度与语言模型推理分开评估。

## 版本演进时间线

<VersionTimeline vendor="grok" />

## 架构参数对比

<ArchTable vendor="grok" />
