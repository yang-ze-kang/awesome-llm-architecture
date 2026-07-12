---
title: MiniMax 架构详解
description: 从 Lightning Attention 混合架构到 Full Attention，再到 MiniMax Sparse Attention 的架构路线分析。
---

# MiniMax 稀宇科技

MiniMax 是观察注意力路线取舍的少见案例：Text-01/M1 以 Lightning 线性注意力为主，M2 为 Agent 与代码质量回归全注意力，M3 又用 MiniMax Sparse Attention 解决百万上下文吞吐。它说明架构演进不是单向替换，而是质量、硬件效率和任务分布共同驱动的摆动。

::: tip 学习重点
不要把 O(n) 自动理解为“优于 O(n²)”。线性注意力节省理论复杂度，但状态压缩可能损失精确检索；全注意力质量稳健但长序列昂贵；稀疏注意力试图只计算最相关的连接。
:::

## 架构总览

<ArchitectureDiagram vendor="minimax" />

## 核心机制拆解

### 1. Lightning Attention 的状态压缩

线性注意力通过重新组织计算，把历史 K/V 汇总为固定或分块状态，避免显式构造完整 n×n 注意力矩阵。Text-01 大约以 7 个 Lightning 层配 1 个 Softmax 层：线性层提供长序列吞吐，周期性 Softmax 层恢复更精确的 token-to-token 交互。

这种混合比例是关键超参数。线性层过多可能影响复制、检索和复杂 in-context learning；全注意力层过多又失去长上下文收益。

### 2. MoE 与超长上下文的成本相乘

Text-01/M1 总参数 456B、激活约 45.9B，并支持百万级上下文。MoE 控制每个 token 的 FFN 成本，线性注意力控制序列长度成本，两者分别作用在 Transformer 的两个主要子层，是正交的效率手段。

### 3. M2 为什么回归 Full Attention

M2 缩小到 230B/10B active，并改用全注意力，目标偏向代码和 Agent。可能的工程解释是：Agent 轨迹需要精确引用早期约束、代码符号和工具输出，全注意力更容易保持稳定质量；同时更低的激活参数抵消部分成本。这里应把“官方确认的结构变化”和“对动机的分析”明确区分。

### 4. M3 的 MSA

M3 用稀疏注意力在 1M 上下文中选择性计算相关连接，介于固定状态的线性注意力与完整全注意力之间。研究重点是稀疏选择器的召回率、选择开销和可训练性：如果索引阶段漏掉关键 token，后续精确 attention 无法恢复信息。

## 架构演化主线

<EvolutionMap vendor="minimax" />

| 路线 | 复杂度直觉 | 强项 | 风险 |
| --- | --- | --- | --- |
| Lightning | 近线性 | 长序列吞吐、固定状态 | 精确检索与状态容量 |
| Hybrid | 大部分线性、少量二次 | 兼顾效率和全局校正 | 层比例需要调优 |
| Full Attention | 二次 | 精确 token 交互 | 长上下文成本 |
| Sparse Attention | 与选中 token 数相关 | 长上下文精确访问 | 索引漏召回、kernel 复杂 |

## 对新架构研究的启发

- 同一团队“回退”到经典结构本身就是有价值的负结果信号。
- 注意力实验应加入代码引用、约束保持、needle 和 Agent 轨迹，而不只看语言建模 loss。
- 报告算法复杂度之外，还要报告 kernel 利用率、prefill/decode 延迟和 batch 扩展性。
- 稀疏选择器应单独评估 recall@k，再评估完整模型质量。

## 版本演进时间线

<VersionTimeline vendor="minimax" />

## 架构参数对比

<ArchTable vendor="minimax" />
