---
title: Mistral 架构详解
description: 理解滑动窗口注意力、rolling KV cache、Mixtral 稀疏 MoE，以及 Mistral 的视觉、代码与推理分支。
---

# Mistral · Mistral AI

Mistral 的特点不是单纯追求最大参数，而是持续寻找更好的能力—延迟—开放性折中。Mistral 7B 用滑动窗口和 rolling buffer 提升小模型效率；Mixtral 将开放 MoE 推向主流；随后 Dense 旗舰、Pixtral、Codestral、Magistral 与 Large 3 分别服务不同工作负载。

::: tip 学习重点
Mistral 很适合研究 **局部注意力怎样形成有效长程感受野**、**top-2 MoE 的容量/通信折中**，以及为什么真实产品线会让 Dense 与 MoE 长期共存。
:::

## 架构总览

<ArchitectureDiagram vendor="mistral" />

## 核心机制拆解

### 1. Sliding Window Attention 与 rolling buffer

Mistral 7B 的每个 token 只直接关注最近 4096 个 token，单层注意力成本由全序列降到固定窗口。随着网络加深，信息可逐层跨窗口传播，最终形成比单层窗口更大的有效感受野。rolling KV buffer 只保留窗口所需缓存，显存不再随总序列无限增长。

代价是远距离精确复制必须经过多层传递。研究时不能只测困惑度，应加入远距离 key-value recall、多跳依赖和不同层数下的信息传播实验。

### 2. Mixtral 的 top-2 MoE

Mixtral 每层有 8 个 FFN 专家，路由器为每个 token 选择 2 个。attention 参数始终共享，模型容量主要增加在 FFN。与 Dense 模型相比，MoE 能在近似激活计算下容纳更多知识和模式；但专家权重占用显存，跨 GPU all-to-all 通信可能成为瓶颈。

“8x7B”也不等于 56B Dense：attention、embedding、norm 等参数并没有复制 8 份。比较模型时应使用实际总参数和激活参数，而不是把专家标称尺寸直接相乘。

### 3. 为什么又推出 Dense Large/Small

Dense 模型有确定的执行路径，batch 较小或通信受限时常能获得更稳定的延迟。Mistral Large 2 与 Small 3 表明，MoE 并非所有场景的默认答案：边缘部署、量化、低并发交互和简单推理栈仍可能偏好 Dense。

### 4. Pixtral、Codestral 与 Magistral

Pixtral 使用视觉编码器处理原生分辨率和不同宽高比，通过 2D RoPE 保留图像空间关系；Codestral 针对 FIM 训练，使模型同时利用光标前后的代码；Magistral 则在 Dense 骨干上强化长思维链。三者展示了“骨干结构、输入表示、训练目标”可以独立专门化。

## 架构演化主线

<EvolutionMap vendor="mistral" />

| 设计 | 解决的问题 | 关键代价 |
| --- | --- | --- |
| SWA | 长序列注意力和 KV 成本 | 远距离信息需跨层传播 |
| top-2 MoE | 扩大 FFN 容量 | 专家权重与 all-to-all 通信 |
| Dense 分档 | 稳定低延迟和易部署 | 每 token 激活全部参数 |
| 原生分辨率 ViT | 避免图像强制缩放 | 视觉 token 数不固定 |
| FIM / reasoning 后训练 | 代码补全或深度推理 | 能力来自数据目标，不应误归因于骨干 |

## 对新架构研究的启发

- 窗口注意力的有效感受野是“窗口 × 深度”的传播问题，不应只看单层 receptive field。
- MoE 实验必须报告网络拓扑、专家并行方式和端到端延迟。
- 专用模型不一定需要新骨干；改变 tokenizer、输入编码或训练目标可能更经济。
- 开放权重不等于同一许可证，研究和商用前仍要核对具体模型条款。

## 版本演进时间线

<VersionTimeline vendor="mistral" />

## 架构参数对比

<ArchTable vendor="mistral" />
