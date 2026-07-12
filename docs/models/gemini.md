---
title: Gemini 架构演化详解
description: 理解 Gemini 的原生多模态、稀疏 MoE、百万上下文、thinking budget、工具调用与长程子 Agent。
---

# Gemini · Google DeepMind

Gemini 的主线是“从预训练开始统一模态”，再把超长上下文、可控思考和工具行动叠加到同一系统。Gemini 1.5 公开确认使用稀疏 MoE 并把上下文推到百万级；2.5 引入 thinking budget；3/3.1 强化推理与 Agent；3.5 Flash 在低延迟档位重点优化长程任务和子 Agent。

::: warning 证据边界
Gemini 1.5 的稀疏 MoE 有公开技术报告；后续版本的专家数、attention、层数等内部配置未公开，不应沿用 1.5 配置进行推断。当前 3.5 Pro 仍未正式发布。
:::

## 系统架构总览

<ArchitectureDiagram vendor="gemini" />

## 核心机制拆解

### 1. 原生多模态与 late fusion 的区别

原生多模态模型从预训练阶段共同学习文本、图像、音频和视频表示，而不是在训练完成的文本 LLM 外接单一视觉适配器。理论优势是跨模态关系能在多层网络中反复交互；代价是数据配比、序列长度和不同模态 token 规模更难平衡。

研究时应比较同一任务上的 early/native fusion 与 adapter/late fusion，并控制视觉编码器、数据量和语言骨干，否则很难确定收益来源。

### 2. Gemini 1.5 的稀疏 MoE 与百万上下文

稀疏 MoE 让每个 token 只激活部分专家，以较低计算获得更大参数容量。百万上下文则同时要求位置外推、长序列训练、KV/attention 优化和高质量长数据。两者结合使模型能够处理长视频和大文档，但专家路由与长序列并行也增加系统复杂度。

### 3. thinking budget

Gemini 2.5 将思考预算暴露为可控变量。预算较高时模型可以执行更多验证和规划，预算较低时追求延迟和成本。对研究者而言，这提供了绘制 scaling curve 的机会：横轴不再只有训练参数量，也包括推理 token。

### 4. 原生工具与 grounding

搜索、地图、代码执行、URL context、函数调用和 computer use 把模型连接到外部状态。工具结果会再次进入上下文，形成 observation—reasoning—action 循环。Grounding 的价值是补充新鲜或精确事实，但也引入检索错误、工具失败和引用不忠实。

### 5. 3.5 Flash 的子 Agent 与长程任务

子 Agent 将大任务拆给多个上下文相对独立的执行单元，再由主模型汇总。这与 MoE 不同：MoE 在单层内部按 token 路由参数，子 Agent 在系统层按任务路由完整推理过程。研究时要计算并行度、重复工作、汇总损失和总 token 成本。

## 架构演化主线

<EvolutionMap vendor="gemini" />

| 层级 | 代表机制 | 关键评测 |
| --- | --- | --- |
| 表示 | 原生文本/图像/音频/视频 | 跨模态组合与时间理解 |
| 容量 | 稀疏 MoE | 路由负载、激活成本 |
| 上下文 | 1M–2M | 长距召回、多跳、长视频 |
| 推理 | thinking budget | 准确率—token—延迟曲线 |
| 行动 | 工具、computer use、子 Agent | 完整任务成功率与成本 |

## 对新架构研究的启发

- 多模态架构不能只用静态图像问答评估，应包含音视频时间关系和跨模态组合。
- 百万上下文应报告不同位置、不同证据密度下的性能，而非单个 needle 分数。
- 子 Agent 的收益要与单 Agent 使用同等总 token 的基线比较。
- 工具增强模型应拆分“选择正确工具、传对参数、理解结果、生成结论”四段误差。

## 版本演进时间线

<VersionTimeline vendor="gemini" />

## 公开架构参数对比

<ArchTable vendor="gemini" />
