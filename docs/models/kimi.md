---
title: Kimi 架构详解
description: 从 Moonshot 长上下文、Kimi-VL 到 Kimi K2 的 1T MoE、MLA、MuonClip 与 Thinking 架构演化。
---

# Kimi · 月之暗面

Kimi 的路线从产品侧的超长上下文能力开始，逐步转向可公开研究的模型架构。Kimi-VL 探索原生分辨率视觉与小激活 MoE；Kimi K2 则采用 1T 总参数、32B 激活参数、MLA 和 384 个路由专家，把目标明确转向代码与 Agent；K2 Thinking 在同一骨干上增加长思维链和交错工具调用。

::: tip 学习重点
重点区分三件事：**产品宣称的可输入长度**、**MLA 带来的 KV cache 压缩**、**MuonClip 对超大 MoE 训练稳定性的贡献**。它们分别属于产品口径、网络结构和优化器。
:::

## 架构总览

<ArchitectureDiagram vendor="kimi" />

## 核心机制拆解

### 1. 长上下文不只是扩大 position limit

早期 Kimi 以长文档问答著称，但产品的“字数”口径不能直接换算成 token。真正可用的长上下文还需要 tokenizer 压缩率、位置外推、KV cache、训练样本长度和长文档检索质量共同支撑。因此研究时应同时报告最大窗口、有效召回距离和吞吐。

### 2. K2 的 MLA + 高容量 MoE

K2 使用 MLA 将历史 K/V 压缩到 latent 表示，降低 128K 上下文的缓存压力。FFN 由 384 个路由专家组成，每 token 选 8 个并加 1 个共享专家。1T 总参数提供专家容量，32B 激活参数控制实际计算；共享专家负责通用模式，路由专家形成专门化。

这种架构对硬件提出双重要求：MLA 需要高效的融合 attention kernel，384 专家需要良好的 expert parallel 和 all-to-all 调度。只计算理论 active FLOPs 会低估通信开销。

### 3. MuonClip：优化器也是规模化架构的一部分

K2 使用 MuonClip 稳定超大规模训练。Muon 类优化通过矩阵更新的正交化改善条件数，Clip 机制控制异常更新。它不改变推理网络，却决定 1T MoE 是否能稳定训练，因此研究新骨干时不能把优化器视为可随意替换的实现细节。

### 4. K2 Thinking 的交错工具调用

Thinking 版不仅生成长 CoT，还允许推理 token 与工具调用交错：模型可以规划、调用工具、读取结果、修正计划再继续。这将评测单位从“单次答案”改变为“完整轨迹”，需要考察工具选择、错误恢复、token 成本和最终任务成功率。

## 架构演化主线

<EvolutionMap vendor="kimi" />

| 层次 | Kimi 的做法 | 研究指标 |
| --- | --- | --- |
| 输入表示 | MoonViT 原生分辨率视觉 | 视觉 token 数、OCR、长图/多图 |
| 注意力 | MLA | KV cache、并发、长距召回 |
| 容量 | 384 专家、top-8 + shared | 专家负载、通信、激活参数 |
| 优化 | MuonClip | loss 稳定性、梯度/更新范数 |
| Agent | long CoT + 交错工具 | 成功率、步骤数、恢复能力 |

## 对新架构研究的启发

- 将“可容纳长文本”和“能利用长文本”作为两个独立目标。
- 超高专家数适合研究专家专门化，但必须配合真实分布式吞吐实验。
- 训练算法、优化器与推理结构应分层做消融，避免错误归因。
- Agent 模型的核心输出是状态—动作轨迹，传统单轮 benchmark 不够。

## 版本演进时间线

<VersionTimeline vendor="kimi" />

## 架构参数对比

<ArchTable vendor="kimi" />
