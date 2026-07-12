---
title: Qwen 通义千问架构详解
description: 从 Qwen1.5、Qwen2、Qwen3 到 Qwen3-Next 与 Qwen3.5，理解 GQA、MoE、混合注意力和原生多模态架构。
---

# Qwen 通义千问

Qwen 是研究“现代通用模型如何同时扩展尺寸、模态和推理方式”的好样本。它没有押注单一骨干：小模型继续使用容易部署的 Dense Transformer，大模型逐步转向 MoE，多模态分支引入 MRoPE 和视觉编码器，Qwen3-Next 又用线性注意力与全注意力混合来降低长序列成本。

::: tip 学习重点
先看三条主线：**GQA/QK-Norm 如何稳定注意力**、**MoE 如何把总容量与激活计算解耦**、**MRoPE/混合注意力如何承载长上下文与多模态**。
:::

## 架构总览

<ArchitectureDiagram vendor="qwen" />

Qwen 的基础块仍是 Pre-Norm decoder-only Transformer：token 先进入注意力子层，再进入 SwiGLU FFN 或专家 FFN，每个子层通过残差连接回到主干。真正发生变化的是注意力的 KV 组织、FFN 是否专家化，以及图像/音频 token 如何进入统一序列。

## 核心机制拆解

### 1. 从 MHA 到 GQA，再到混合序列建模

Qwen1.5 的不同尺寸混用 MHA 与 GQA；Qwen2 起主线统一为 GQA。GQA 让多个 query head 共享较少的 K/V head，KV cache 因而明显减小，适合长上下文和高并发服务。Qwen3 进一步加入 QK-Norm，在注意力打分前约束 Q/K 的尺度，降低大模型训练中 attention logit 过大的风险。

Qwen3-Next 不再让每层都做二次复杂度的全注意力，而是以 **3 层 Gated DeltaNet + 1 层全注意力**交错：线性注意力负责高吞吐地传播局部与累积状态，全注意力周期性恢复精确的全局 token 交互。这类混合结构的研究价值在于，它避免了“全部换成线性注意力”可能带来的检索和精确复制能力损失。

### 2. Dense 与 MoE 为什么长期并存

Dense 模型每个 token 都经过全部 FFN 参数，部署路径简单、延迟稳定，适合端侧和中小尺寸。MoE 则把 FFN 换成许多专家，由路由器只激活少量专家。例如 Qwen3-235B-A22B 总参数 235B、每 token 约激活 22B；Qwen3-Next-80B-A3B 用 512 个专家把激活量压到约 3B。

这不是“免费扩大模型”：专家权重仍需存储和跨设备通信，路由还要处理负载均衡。研究时应同时比较总参数、激活参数、专家数量、top-k、是否存在共享专家，而不能只看模型名中的总参数。

### 3. RoPE、YaRN 与 MRoPE

文本模型以 RoPE 编码相对位置，并用 YaRN 等方法把训练长度外推到更长上下文。Qwen2.5-VL 的 MRoPE 将位置拆成时间、高度、宽度等维度，使文本、图片网格和视频帧能在统一序列里保持各自的几何关系。Qwen3-VL 的 Interleaved-MRoPE 又进一步面向交错的图文和长视频输入。

### 4. “thinking / non-thinking”是训练范式，不是另一套骨干

Qwen3 可在同一模型中切换快速回答与深度思考。两种模式共享骨干参数，差异主要来自后训练数据、控制 token、强化学习和推理时预算。研究新架构时要把 **网络结构创新** 与 **后训练/推理策略创新** 分开归因。

## 架构演化主线

<EvolutionMap vendor="qwen" />

| 阶段 | 主要矛盾 | Qwen 的选择 | 值得研究的问题 |
| --- | --- | --- | --- |
| Qwen1.5 | 建立可靠通用基线 | Dense、多尺寸、RoPE/SwiGLU | 模型宽度、深度和数据量如何配比 |
| Qwen2/2.5 | 长上下文与专业能力 | GQA、MoE、Coder/Math/VL 分支 | 通用骨干与领域数据如何共享 |
| Qwen3 | 推理模式统一 | QK-Norm、thinking/non-thinking | 单模型如何动态分配推理预算 |
| Qwen3-Next | 长序列成本 | DeltaNet/全注意力混合、高稀疏 MoE | 线性状态与精确检索怎样互补 |
| Qwen3-VL/3.5 | 原生多模态 Agent | 多层视觉融合、MRoPE、工具训练 | 感知、规划、行动能否在统一 token 空间学习 |

## 对新架构研究的启发

1. **不要只优化 FLOPs。** GQA、线性注意力和高稀疏 MoE 会同时改变显存、通信、首 token 延迟和持续吞吐。
2. **保留“精确通道”。** Qwen3-Next 的混合注意力说明，廉价的线性状态最好与周期性全注意力配合。
3. **位置表示是多模态骨干的一部分。** MRoPE 不只是扩长文本，而是在统一序列中编码空间和时间结构。
4. **评测要拆模式。** thinking 与 non-thinking 的准确率、token 消耗和延迟必须分别报告。

## 版本演进时间线

下面的时间线补充每个版本的训练方式、能力变化和公开来源。

<VersionTimeline vendor="qwen" />

## 架构参数对比

<ArchTable vendor="qwen" />
