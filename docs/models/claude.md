---
title: Claude 架构演化详解
description: 理解 Claude 的 Constitutional AI、长上下文、extended/adaptive thinking、computer use 与长程 Agent 系统。
---

# Claude · Anthropic

Claude 的内部网络始终闭源，但训练和系统范式有清晰主线：Constitutional AI 让模型依据一组原则进行自我批评和修订；Claude 3 建立 Haiku/Sonnet/Opus 分档并加入视觉；3.7 引入 extended thinking；4 代以后转向 adaptive thinking、effort 控制、computer use 和长程 Agent。

::: warning 证据边界
Haiku、Sonnet、Opus、Fable 是能力/成本档位，不是公开的参数量等级。模型是否 Dense/MoE、层数、attention 和位置编码均未披露。
:::

## 系统架构总览

<ArchitectureDiagram vendor="claude" />

## 核心机制拆解

### 1. Constitutional AI 与 RLAIF

Constitutional AI 使用显式原则指导模型评审和修改回答，再利用 AI 反馈形成偏好信号。与纯人工偏好相比，它能扩展监督规模并提高规则一致性。其研究对象是数据生成与奖励体系，不是一个新的 attention 层。

完整链路可理解为：预训练模型生成回答 → 模型依据 constitution 批评/修订 → 产生偏好对 → 监督微调或 RLAIF/RLHF → 安全评测。关键问题是原则冲突、反馈模型偏差和对能力的影响。

### 2. 长上下文与上下文工程

Claude 3 以 200K 上下文著称，后续扩到 1M。长窗口的价值不仅在位置编码，还依赖文档组织、prompt caching、检索、压缩和长程注意力质量。对 Agent 而言，上下文还承担工作记忆：保存计划、工具结果、代码差异和失败记录。

### 3. extended thinking 到 adaptive thinking

extended thinking 允许模型显式使用额外推理预算；adaptive thinking 则让模型根据任务和 effort 参数自行决定思考深度。固定 budget 易控制成本，自适应预算可能更高效，但需要防止简单任务过度思考或困难任务提前停止。

### 4. computer use 与 Agent loop

computer use 把屏幕截图等环境观察输入模型，模型输出鼠标、键盘或工具动作，再读取新状态继续循环。架构研究从单次前向扩展为 partially observable control loop：感知误差、动作 grounding、状态漂移、恢复策略和安全确认都会决定最终表现。

### 5. 长程 Agent 的上下文管理

长任务不能无限堆积历史，需要 compaction、摘要、文件记忆和子任务边界。模型能力、上下文窗口与外部记忆策略共同决定可持续工作时长。tokenizer 更新也会改变相同任务的 token 成本，因此跨代比较要使用真实工作负载。

## 架构演化主线

<EvolutionMap vendor="claude" />

| 系统模块 | 作用 | 主要失败模式 |
| --- | --- | --- |
| Constitution/RLAIF | 可扩展原则对齐 | 原则歧义、反馈偏差 |
| Long context | 工作记忆与大文档 | 中间遗忘、错误累积 |
| Adaptive thinking | 动态分配推理预算 | 过度/不足思考 |
| Computer use | 连接真实 GUI 环境 | 视觉误判、动作漂移 |
| Compaction/工具 | 延长 Agent 轨迹 | 摘要丢信息、工具错误 |

## 对新架构研究的启发

- 长程 Agent benchmark 应允许失败恢复，而不是只测一次成功率。
- 比较 adaptive reasoning 时应同时报告 effort、token、延迟和成功率。
- 外部记忆与 compaction 是模型系统结构，适合与更大 context window 做成本对照。
- 对齐方法要同时评估安全、helpfulness 和过度拒绝。

## 版本演进时间线

<VersionTimeline vendor="claude" />

## 公开架构参数对比

<ArchTable vendor="claude" />
