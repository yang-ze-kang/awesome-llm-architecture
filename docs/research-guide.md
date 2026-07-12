---
title: LLM 架构研究指南
description: 一套从网络结构、训练方法、推理系统到实验设计的 LLM 架构研究框架。
---

# LLM 架构研究指南

看懂模型名和参数表不等于理解架构。研究一个新模型时，建议把问题拆成 **表示、序列混合、参数容量、训练目标、推理系统** 五层；每层分别确认公开证据、成本变化和质量收益，再设计控制变量实验。

## 一张通用拆解图

```text
原始输入
  │
  ├─ tokenizer / patch / audio frame
  ▼
Embedding 与位置表示
  │
  ▼
重复 N 次的骨干块
  ├─ Attention / Linear Attention / State Space / Sparse Retrieval
  ├─ FFN / Dense / MoE Router + Experts
  ├─ Norm、Residual、Gate
  ▼
LM Head / 多模态输出头
  │
  ▼
SFT、偏好优化、推理 RL、工具训练
  │
  ▼
路由器、缓存、检索、工具、Agent Runtime
```

这张图有两个重要边界：后训练能大幅改变能力，但不一定改变骨干；工具和多 Agent 能大幅改变任务成功率，但不等于模型内部采用 MoE。

## 五层研究框架

### 1. 输入表示层

先确认 tokenizer 的词表、字节回退、多语言压缩率；多模态模型还要看视觉 patch、动态分辨率、音频帧和模态连接器。token 数决定后面每层的计算，因此 tokenizer 和视觉压缩器也是效率架构。

建议测量：不同语言 chars/token、代码 tokens/line、不同分辨率的视觉 token 数，以及模态混排后的长度。

### 2. 序列混合层

Attention 决定当前 token 怎样读取历史状态：

- MHA/GQA/MQA 主要改变 KV cache 和头共享方式。
- MLA 学习低秩 KV latent，压缩历史表示。
- Sliding Window 限制直接访问距离，通过深度传播远程信息。
- Linear Attention/DeltaNet 将历史压缩为递推状态。
- Sparse Attention 先选择少量相关 token，再精确计算注意力。

不要只比较 O(n²) 与 O(n)。应分别测 prefill、decode、长距召回、复制、代码符号引用和真实硬件利用率。

### 3. 参数容量层

Dense 模型每 token 激活全部 FFN；MoE 用路由器选择少量专家。至少记录：

| 字段 | 为什么重要 |
| --- | --- |
| 总参数 | 权重存储、模型容量 |
| 激活参数 | 单 token 理论计算 |
| 专家数 / top-k | 稀疏度与专门化空间 |
| 共享专家 | 通用知识是否走固定路径 |
| 路由算法 | 负载、稳定性与 token 丢弃 |
| 专家并行拓扑 | 实际 all-to-all 通信成本 |

不能把 30B active MoE 简单等同于 30B Dense：前者仍需保存和调度更大的总权重。

### 4. 训练与推理策略层

预训练目标、MTP、SFT、DPO/GRPO/CISPO、蒸馏、thinking budget 都会改变行为。做架构消融时，应先固定训练 token、数据质量、优化器和后训练预算；否则“新层结构”的收益可能实际来自更多数据或更多 RL。

推理模型还要固定 test-time compute。推荐同时报告 pass@1、平均思考 token、首 token 延迟、总延迟和单位成功任务成本。

### 5. 系统与 Agent 层

现代模型通常运行在路由器、prompt cache、检索、代码执行、computer use、上下文压缩和多 Agent 调度之中。系统能力应画在模型骨干外部，并单独评测：

- 工具选择是否正确；
- 参数是否填写正确；
- 是否理解工具返回；
- 失败后能否恢复；
- 最终任务成功需要多少模型调用和 token。

## 成本分析：至少拆成四笔账

### 权重内存

近似为 `参数量 × 每参数字节数`。量化能降低它，但 MoE 即使激活很少，全部专家通常仍需驻留在某处。

### KV cache

经典注意力可近似理解为：

`层数 × 2(K/V) × 序列长度 × KV heads × head_dim × 每元素字节数`

GQA/MQA 减 KV heads，MLA 减 latent 维度，滑动窗口减保留长度；三者作用点不同。

### Prefill

一次处理完整输入，容易受 attention 二次复杂度和长序列显存影响。线性/稀疏注意力的理论优势通常先体现在这里。

### Decode

逐 token 生成，每步读取缓存，更受内存带宽、KV cache、MoE 路由和 batch 调度影响。只报告 prefill 加速不能说明聊天或 Agent 的真实吞吐。

## 推荐实验矩阵

| 研究问题 | 控制变量 | 主要指标 | 容易遗漏的指标 |
| --- | --- | --- | --- |
| GQA vs MLA | 参数、数据、上下文 | 质量、KV 内存、decode tok/s | kernel 成熟度、量化误差 |
| Full vs Linear | 训练 FLOPs、层数 | 长文本质量、prefill | 精确复制、状态饱和 |
| Full vs Sparse | 访问预算 | recall、吞吐 | 索引器开销与漏召回 |
| Dense vs MoE | active FLOPs | loss、能力、吞吐 | 总权重、通信、尾延迟 |
| RoPE vs partial/iRoPE | 训练长度 | 外推、位置敏感任务 | 短文本回退 |
| 普通 vs Thinking | 同一骨干 | 推理准确率 | 思考 token、总延迟 |
| 单 Agent vs 多 Agent | 总 token/工具预算 | 任务成功率 | 重复工作、汇总损失 |

## 阅读本项目的建议顺序

1. 先读 [架构术语表](/concepts)，建立 Attention、MoE、位置编码和训练方法的词汇。
2. 用 [Llama](/models/llama) 或 [Mistral](/models/mistral) 建立 Dense/GQA/SWA 基线。
3. 用 [DeepSeek](/models/deepseek) 学 MLA、细粒度 MoE、MTP 和稀疏注意力。
4. 用 [Qwen](/models/qwen) 对比 Dense/MoE、线性/全注意力和多模态位置编码。
5. 用 [MiniMax](/models/minimax) 理解线性、全量、稀疏注意力之间的路线反复。
6. 最后读 [GPT](/models/chatgpt)、[Claude](/models/claude)、[Gemini](/models/gemini)，练习在闭源条件下区分网络事实与系统能力。

## 记录新论文的模板

每读一篇论文，至少回答以下问题：

1. 它替换了通用架构图中的哪一层？
2. 主要节省权重、激活、KV、attention 访问还是推理 token？
3. 与最强标准基线是否使用相同数据和计算预算？
4. 收益在 prefill、decode、训练还是 Agent 系统哪个阶段出现？
5. 有哪些质量退化、硬件限制或未报告指标？
6. 代码、权重和消融是否足以复现结论？

如果这六个问题答不清，优先把结论记为“有待验证”，而不是直接把新模块加入自己的架构。
