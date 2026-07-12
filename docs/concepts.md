---
title: 架构术语表
---

# 架构术语表

LLM 架构页面中反复出现的关键术语。中文解释，术语保留英文。

## Attention 注意力机制

- **MHA (Multi-Head Attention)** — 标准多头注意力。每个 head 有独立的 Q/K/V，表达力强但 KV cache 显存开销大。
- **MQA (Multi-Query Attention)** — 所有 head 共享一组 K/V，大幅减小 KV cache，但质量略降。
- **GQA (Grouped-Query Attention)** — 介于 MHA 与 MQA 之间：多个 head 分组共享 K/V。当前开源模型的主流选择（Qwen、Llama 等）。
- **MLA (Multi-head Latent Attention)** — DeepSeek 首创。将 K/V 压缩到低秩潜空间，推理时显存占用远低于 GQA，同时保持接近 MHA 的质量。
- **Linear Attention（线性注意力）** — 如 MiniMax 的 Lightning Attention。将注意力复杂度从 O(n²) 降到 O(n)，适合超长上下文；通常与少量 Softmax 层混合使用（Hybrid）。
- **SWA (Sliding Window Attention)** — 每个 token 只关注固定窗口内的历史，单层成本与总序列长度解耦。远距离信息需要跨层传播；Mistral 7B 是代表。
- **Sparse Attention（稀疏注意力）** — 不计算完整 n×n 连接，而是通过规则或学习到的索引器选择少量历史位置。DeepSeek DSA、MiniMax MSA 属于这一方向。
- **DSA (DeepSeek Sparse Attention)** — 先由轻量索引器筛选相关 token，再执行精确注意力。它与 MLA 互补：MLA 压缩每个 token 的 KV，DSA 减少实际访问的 token 数。
- **Gated DeltaNet** — 一类带门控和 delta 更新的线性递推网络，用固定状态汇总历史。Qwen3-Next 将它与全注意力按 3:1 交错。
- **QK-Norm** — 在计算 QKᵀ 前归一化 query/key，控制 attention logits 的尺度，常用于大模型训练稳定和长上下文。

### Attention 成本应该怎么读

- **Prefill**：一次处理完整 prompt，长序列下容易受 attention 复杂度限制。
- **Decode**：逐 token 生成，每一步读取历史缓存，更容易受 KV cache 与内存带宽限制。
- **KV cache**：保存每层历史 K/V。GQA/MQA 减少 KV head，MLA 压缩 KV 维度，SWA 减少保留长度；三者不是同一种优化。

## FFN 前馈网络

- **SwiGLU** — 基于 GLU（门控线性单元）+ Swish 激活的前馈层，几乎所有现代 LLM 的标配，优于传统 ReLU/GELU MLP。

## MoE 混合专家

- **MoE (Mixture-of-Experts)** — 将 FFN 拆成多个"专家"，每个 token 只激活其中少数几个（如 256 选 8）。总参数量大但激活参数量小，用较低推理成本换取更大容量。
- **总参数 vs 激活参数** — MoE 模型的总参数（如 DeepSeek-V3 671B）远大于每次前向实际参与计算的激活参数（37B）。
- **共享专家（Shared Expert）** — 部分 MoE（DeepSeek、Qwen2 等）设置始终激活的共享专家，负责通用能力，其余为路由专家。
- **细粒度专家 / 无辅助损失负载均衡** — DeepSeekMoE 的做法：更多更小的专家 + 无需辅助 loss 的路由均衡策略。
- **Router / top-k** — 路由器为每个 token 计算专家分数，选择最高的 k 个专家。k 越大，单 token 计算与专家组合能力通常都越高。
- **Expert Parallelism** — 将专家分布到不同设备。理论 active FLOPs 很低时，all-to-all 通信仍可能成为真实瓶颈。
- **Token dropping** — 专家容量不足时丢弃或绕过溢出的 token。现代 loss-free balancing 尝试减少这种质量风险。

## Tokenizer 分词器

- **BPE / BBPE (Byte-level BPE)** — 字节级 BPE 分词，现代 LLM 通用。词表大小（vocab）影响多语言与压缩率，如 Qwen 的 151k、DeepSeek 的 128k。
- **动态分辨率视觉 token** — 不把所有图片强制缩放到同一尺寸，而是按原始宽高比切 patch。细节保留更好，但序列长度和计算量随图片变化。
- **Early Fusion / Late Fusion** — Early fusion 较早把不同模态放进统一骨干共同建模；late fusion/adapter 路线先独立编码，再通过连接器或交叉注意力接入成熟 LLM。
- **Cross Attention（交叉注意力）** — query 来自语言流，K/V 来自视觉等另一模态。适合在冻结文本骨干时加入新模态。

## 位置编码与其他

- **RoPE (Rotary Position Embedding)** — 旋转位置编码，现代 LLM 事实标准，便于长文本外推。
- **YaRN** — 一种 RoPE 长上下文外推方法，在不重训的情况下扩展有效上下文长度。
- **MRoPE (Multimodal RoPE)** — 将位置轴扩展到文本序列、图像高度/宽度和视频时间等维度，使不同模态共享序列又保留几何结构。
- **partial RoPE** — 只对 Q/K 的部分通道施加 RoPE，保留一部分无显式位置旋转的内容通道。
- **iRoPE** — 在不同层交错使用 RoPE 与 NoPE，兼顾位置归纳偏置和超长外推。
- **NoPE** — 不显式注入位置编码。网络仍可能从因果 mask 和数据中学习顺序，但外推行为与 RoPE 不同。
- **RMSNorm / Pre-Norm** — RMSNorm 只按均方根缩放激活；Pre-Norm 在子层前归一化，通常有利于深层 Transformer 稳定训练。
- **MTP (Multi-Token Prediction)** — DeepSeek-V3 的训练目标之一：一次预测多个后续 token，提升训练效率与推理（可配合投机解码）。

## 训练相关

- **预训练（Pre-training）** — 在海量语料上做 next-token 预测，规模常以 tokens 计（如 15T、36T）。
- **SFT（监督微调）** — 用高质量指令-回答对微调。
- **RLHF / RLAIF** — 基于人类/AI 反馈的强化学习对齐。
- **DPO / GRPO / CISPO** — 各类偏好优化 / 策略优化算法（DPO 直接偏好优化；GRPO 为 DeepSeek 用于推理的 RL 算法；CISPO 为 MiniMax M1 所用）。
- **蒸馏（Distillation）** — 用强模型的输出训练小模型，如 DeepSeek-R1 蒸馏到 Qwen/Llama。
- **深度思考 / Long CoT** — 推理模型在输出前生成长链思维（chain-of-thought），并可通过 RL 强化。
- **Thinking Budget / Reasoning Effort** — 控制推理阶段可使用的思考 token 或计算强度。它改变 test-time compute，不一定改变模型骨干。
- **Test-time Compute** — 在训练结束后，通过更多采样、搜索、验证或思考 token 换取更高任务成功率。

## 系统与 Agent

- **Tool Use / Function Calling** — 模型生成结构化工具名和参数，系统执行后把结果返回模型。应分别评估工具选择、参数、结果理解和最终答案。
- **Computer Use** — 模型读取截图或界面状态并生成鼠标/键盘动作，是感知—行动闭环而非单次文本生成。
- **Prompt Caching** — 复用相同 prompt 前缀的中间计算，降低长系统提示和 Agent 历史的重复 prefill 成本。
- **Context Compaction** — 将过长历史压缩成摘要或结构化状态，延长 Agent 工作轨迹，但可能丢失细节。
- **Multi-Agent** — 多个完整模型实例/角色在任务层协作。它与 MoE 不同：MoE 是单个网络内部按 token 选择参数专家。

## 常见评测指标

- **TTFT (Time to First Token)** — 从请求到首个输出 token，主要受排队、prefill 和服务调度影响。
- **Tokens/s** — 持续解码吞吐；需要注明 batch、输入/输出长度、量化和硬件。
- **Active Parameters** — 一次 token 前向实际参与计算的参数近似量，不包含通信与全部权重存储成本。
- **Needle-in-a-Haystack** — 在长上下文中寻找单个证据；容易被针对性优化，不能替代多跳和真实长文档评测。
- **Task Success Rate** — Agent 是否真正完成任务。应同时报告步骤数、工具调用、token、失败恢复和总成本。
