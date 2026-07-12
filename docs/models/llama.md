---
title: Llama 架构详解
description: 从 Llama 2/3 的 Dense Transformer，到 Llama 3.2 Vision 视觉适配器与 Llama 4 原生多模态 MoE。
---

# Llama · Meta

Llama 是现代开放模型生态最重要的结构基线之一。Llama 2/3 保持简洁的 decoder-only Dense Transformer，因而大量训练框架、推理引擎和下游研究都以它为默认参照；Llama 3.2 Vision 用最小侵入的交叉注意力适配视觉；Llama 4 则转向 early-fusion 多模态 MoE。

::: tip 学习重点
对比三个问题：**Dense 基线为什么经久不衰**、**外挂视觉适配器怎样避免破坏文本能力**、**Llama 4 为什么同时引入 MoE、early fusion 和 iRoPE**。
:::

## 架构总览

<ArchitectureDiagram vendor="llama" />

## 核心机制拆解

### 1. 作为基线的 Pre-Norm Dense Transformer

Llama 的经典块由 RMSNorm、self-attention、SwiGLU FFN 和残差连接组成。Pre-Norm 让深层网络更容易优化；SwiGLU 用门控分支提升 FFN 表达力；RoPE 把相对位置信息注入 Q/K。结构朴素意味着算子容易融合、量化路径成熟，也使架构实验更容易控制变量。

Llama 2 的大尺寸模型采用 GQA，Llama 3 全尺寸进一步统一 GQA。相比 MHA，GQA 显著减少 KV cache；相比 MQA，它保留多组 K/V，通常有更好的质量—内存折中。

### 2. Llama 3：更多数据、词表和规模，而非激进换骨干

Llama 3/3.1 仍是 Dense，但词表从约 32k 扩到 128k，减少多语言和代码的 token 膨胀；最大尺寸扩到 405B，上下文扩到 128K。它说明训练数据、tokenizer、规模和后训练足以在固定骨干上取得巨大提升，是评估“新架构是否真的必要”的重要对照组。

### 3. Llama 3.2 Vision：冻结文本骨干的适配器路线

Vision 版本在已有文本模型上接入图像编码器，并通过交叉注意力层把视觉特征注入语言主干。训练时尽量保持文本参数稳定，降低灾难性遗忘。这种路线模块清晰、复用成熟 LLM，但视觉与语言的融合发生较晚，对细粒度早期跨模态交互存在上限。

### 4. Llama 4：early fusion、MoE 与 iRoPE

Llama 4 将图像和文本更早映射到统一表示，让骨干从预训练阶段就学习跨模态关系。FFN 转为稀疏 MoE：Maverick 有大量路由专家，每 token 只激活一个路由专家并结合共享专家，以约 17B 激活参数承载数百 B 总容量。

iRoPE 将使用 RoPE 的层与不显式注入位置的层交错。RoPE 层保留局部顺序归纳偏置，NoPE 层降低超长外推时旋转频率带来的限制；这是一种“不要让每层承担同一种位置机制”的设计。

## 架构演化主线

<EvolutionMap vendor="llama" />

| 路线 | 优点 | 局限 | 适合的研究问题 |
| --- | --- | --- | --- |
| Dense 文本骨干 | 简单、稳定、部署成熟 | 每 token 激活全部参数 | scaling law、量化、蒸馏 |
| 视觉适配器 | 复用文本模型、训练风险低 | 融合较晚 | 模态适配与灾难性遗忘 |
| early fusion | 跨模态交互更充分 | 数据和训练成本高 | 统一表征、多模态推理 |
| MoE | 容量大、激活计算低 | 路由通信复杂 | 专家专门化与负载均衡 |
| iRoPE | 面向超长外推 | 机制和实现更复杂 | 位置编码的分层异构设计 |

## 对新架构研究的启发

- 任何新骨干都应与强 Dense 基线比较；固定数据和参数预算尤其重要。
- 模态融合位置本身就是架构超参数：输入级、层间交叉注意力和 early fusion 各有取舍。
- 超长上下文不只由 attention 决定，位置编码、训练长度、数据分布和检索评测同样关键。
- MoE 的“17B active”不能与 17B Dense 直接等价，因为显存容量和通信模式完全不同。

## 版本演进时间线

<VersionTimeline vendor="llama" />

## 架构参数对比

<ArchTable vendor="llama" />
