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

## FFN 前馈网络

- **SwiGLU** — 基于 GLU（门控线性单元）+ Swish 激活的前馈层，几乎所有现代 LLM 的标配，优于传统 ReLU/GELU MLP。

## MoE 混合专家

- **MoE (Mixture-of-Experts)** — 将 FFN 拆成多个"专家"，每个 token 只激活其中少数几个（如 256 选 8）。总参数量大但激活参数量小，用较低推理成本换取更大容量。
- **总参数 vs 激活参数** — MoE 模型的总参数（如 DeepSeek-V3 671B）远大于每次前向实际参与计算的激活参数（37B）。
- **共享专家（Shared Expert）** — 部分 MoE（DeepSeek、Qwen2 等）设置始终激活的共享专家，负责通用能力，其余为路由专家。
- **细粒度专家 / 无辅助损失负载均衡** — DeepSeekMoE 的做法：更多更小的专家 + 无需辅助 loss 的路由均衡策略。

## Tokenizer 分词器

- **BPE / BBPE (Byte-level BPE)** — 字节级 BPE 分词，现代 LLM 通用。词表大小（vocab）影响多语言与压缩率，如 Qwen 的 151k、DeepSeek 的 128k。

## 位置编码与其他

- **RoPE (Rotary Position Embedding)** — 旋转位置编码，现代 LLM 事实标准，便于长文本外推。
- **YaRN** — 一种 RoPE 长上下文外推方法，在不重训的情况下扩展有效上下文长度。
- **MTP (Multi-Token Prediction)** — DeepSeek-V3 的训练目标之一：一次预测多个后续 token，提升训练效率与推理（可配合投机解码）。

## 训练相关

- **预训练（Pre-training）** — 在海量语料上做 next-token 预测，规模常以 tokens 计（如 15T、36T）。
- **SFT（监督微调）** — 用高质量指令-回答对微调。
- **RLHF / RLAIF** — 基于人类/AI 反馈的强化学习对齐。
- **DPO / GRPO / CISPO** — 各类偏好优化 / 策略优化算法（DPO 直接偏好优化；GRPO 为 DeepSeek 用于推理的 RL 算法；CISPO 为 MiniMax M1 所用）。
- **蒸馏（Distillation）** — 用强模型的输出训练小模型，如 DeepSeek-R1 蒸馏到 Qwen/Llama。
- **深度思考 / Long CoT** — 推理模型在输出前生成长链思维（chain-of-thought），并可通过 RL 强化。
