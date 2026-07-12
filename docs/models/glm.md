---
title: GLM 架构详解
description: 从 GLM-4 Dense/GQA 到 GLM-4.5 细粒度 MoE、QK-Norm、MTP 与 GLM-5 DSA 稀疏注意力。
---

# GLM · 智谱 AI

GLM 系列从自回归填空式预训练路线发展而来。当前最清晰的结构跃迁发生在 GLM-4.5：从开放的 9B Dense 基线转向 355B/32B active 的细粒度 MoE，并围绕 Agentic、Reasoning、Coding（ARC）调整网络深宽比、注意力头、QK-Norm、MTP 和负载均衡。GLM-5 继续扩大容量并引入 DSA。

::: tip 学习重点
GLM 值得用来研究 **深度/宽度配比**、**partial RoPE 与 QK-Norm**、**loss-free MoE balancing**，以及稀疏注意力如何从长上下文优化走向 Agent 工程。
:::

## 架构总览

<ArchitectureDiagram vendor="glm" />

## 核心机制拆解

### 1. GLM-4 的 Dense 基线

开放的 GLM-4-9B 使用 GQA、RMSNorm、RoPE 和 SwiGLU，属于成熟 decoder-only 设计。GQA 控制 KV cache，1M 长上下文变体则需要额外的长序列训练和外推策略。闭源旗舰 GLM-4 的规模未公开，不能把 9B 配置直接套用到旗舰。

### 2. GLM-4.5：更深、更窄的 MoE

GLM-4.5/4.5-Air 将 FFN 专家化，总参数分别约 355B/106B、激活约 32B/12B。技术路线强调相对更小隐藏维度、更深层数和较多注意力头，以增加多步变换深度并服务推理与代码。细粒度专家加共享专家扩大容量，sigmoid/top-k 路由配合动态 bias 实现无额外主损失干扰的负载均衡。

### 3. partial RoPE 与 QK-Norm

partial RoPE 只对 Q/K 的部分维度施加旋转位置编码，让一部分通道保留位置信息，另一部分更自由地表达内容。QK-Norm 则在点积前稳定 Q/K 尺度。两者组合试图兼顾长上下文外推、内容匹配和训练稳定性。

### 4. MTP、视觉分支与 DSA

MTP 为后续多个 token 提供辅助预测，可用于更密集训练和投机解码。GLM-4.5V 将视觉编码器接到 Air MoE 基座，使图片、视频和文档进入长思维链。GLM-5 的 DSA 只让 query 访问筛选后的历史位置，目标是降低 200K 上下文下的 attention 成本。

## 架构演化主线

<EvolutionMap vendor="glm" />

| 设计轴 | 早期 | 当前方向 | 研究问题 |
| --- | --- | --- | --- |
| FFN | Dense SwiGLU | 细粒度 MoE + shared | 专家是否形成可解释专门化 |
| Attention | GQA | QK-Norm + DSA | 稳定性和稀疏召回如何平衡 |
| Position | RoPE | partial RoPE | 位置/内容通道如何分配 |
| Decode | 单 token 目标 | MTP | 训练收益与投机接受率 |
| Modality | 文本/外挂视觉 | MoE 多模态推理 | 感知特征在哪些层融合最好 |

## 对新架构研究的启发

- 深度和宽度不能只按参数量等价替换，深网络对优化、并行和推理延迟影响不同。
- partial positional encoding 提供了比“全用/全不用 RoPE”更连续的搜索空间。
- MoE balance 方法应同时看专家利用率与主任务 loss，均匀不等于高质量。
- 多模态 Agent 要评估视觉 grounding 到工具动作的完整链路。

## 版本演进时间线

<VersionTimeline vendor="glm" />

## 架构参数对比

<ArchTable vendor="glm" />
