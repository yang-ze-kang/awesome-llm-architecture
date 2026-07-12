---
title: Seed / 豆包架构详解
description: 区分开放的 Seed-OSS Dense 长上下文架构与闭源豆包 MoE、多模态、深度思考系统演化。
---

# Seed · 字节跳动

Seed 采用双线策略：Seed-OSS-36B 提供可研究的开放 Dense 长上下文骨干；豆包 Seed 1.x/2.x 是闭源 MoE 多模态旗舰。学习时应以 Seed-OSS 理解实际网络，以闭源版本理解产品能力和训练范式的演进，而不能把两条线的配置互相套用。

::: warning 证据边界
豆包旗舰只确认了 MoE、上下文和多模态等公开信息。专家数、激活参数、attention、层数和位置编码未知，页面不会用 Seed-OSS 配置填补这些空白。
:::

## 架构总览

<ArchitectureDiagram vendor="seed" />

## 核心机制拆解

### 1. Seed-OSS-36B 的研究价值

Seed-OSS 是 36B Dense decoder，采用 GQA、RoPE、RMSNorm 和 SwiGLU，原生支持 512K 上下文。结构本身偏经典，研究价值在于大 Dense 模型如何训练超长上下文、如何控制 thinking budget，以及长序列下的内存和数据配方。

Dense 意味着每 token 激活全部 FFN 参数，部署显存与计算可预测；它也是评估 MoE 是否真正带来收益的良好对照。

### 2. 可控 thinking budget

thinking budget 控制推理阶段可消耗的思考 token。它不是改变 attention 层，而是通过训练控制和解码参数改变 test-time compute。评测时应画出准确率—思考 token—延迟曲线，而不是只比较单个默认点。

### 3. 闭源旗舰的 MoE 与多模态

Seed 1.5/1.6 起确认采用 MoE，并提供思考和多模态版本；Seed 2.0/2.1 面向真实世界复杂任务。公开信息足以说明系统从对话走向“感知—推理—行动”，但不足以判断它使用 GQA、MLA 或稀疏注意力。

### 4. 研究闭源模型的方法

可以通过 API 做上下文退化、视觉 grounding、工具调用和推理预算实验；可以测量输入长度、首 token 延迟、输出吞吐和错误类型；但这些只能描述行为，不应直接命名内部架构。

## 架构演化主线

<EvolutionMap vendor="seed" />

| 路线 | 能确定什么 | 最适合研究什么 |
| --- | --- | --- |
| Seed-OSS | Dense/GQA/RoPE/SwiGLU/512K | 长上下文训练、推理预算、部署 |
| Doubao-pro | 产品上下文与对话能力 | 服务化、中文体验、行为评测 |
| Seed 1.5/1.6 | MoE、thinking、多模态 | 模式切换与多模态任务 |
| Seed 2.x | 生产级多模态工作流 | Agent 成功率、工具与真实任务 |

## 对新架构研究的启发

- 开放 Dense 与闭源 MoE 可以形成“结构透明度不同”的对照，但结论必须限制在可观测层。
- thinking budget 应作为连续计算变量研究。
- 超长上下文模型需要真实长数据训练，位置外推只是其中一环。
- 对未知字段保持 unknown，比填入行业常见配置更有科研价值。

## 版本演进时间线

<VersionTimeline vendor="seed" />

## 架构参数对比

<ArchTable vendor="seed" />
