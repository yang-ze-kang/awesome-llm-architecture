export interface EvolutionStep {
  version: string
  change: string
  effect: string
}

export interface ModelGuide {
  focus: string
  evidence: string
  input: string
  representation: string
  attention: string
  ffn: string
  position: string
  training: string
  output: string
  caveat: string
  evolution: EvolutionStep[]
}

// Educational summaries used by the visual explainers. They intentionally
// describe only public architecture details; closed-model diagrams stay at the
// observable system level instead of filling unknown internals with guesses.
export const modelGuides: Record<string, ModelGuide> = {
  qwen: {
    focus: 'Dense、MoE 与多模态并行演进，最终走向高稀疏混合注意力和原生多模态 Agent。',
    evidence: '开放权重、技术报告与官方模型卡',
    input: '文本 / 图像 / 音频 / 视频',
    representation: '大词表 tokenizer；ViT 或音频编码器；多模态位置对齐',
    attention: 'MHA/GQA → QK-Norm → Gated DeltaNet + 全注意力混合',
    ffn: 'SwiGLU；Dense 与细粒度 MoE 双线；高稀疏专家路由',
    position: 'RoPE / YaRN / MRoPE；32K → 128K → 256K/1M',
    training: '专用 Coder/Math → thinking/non-thinking 统一 → MTP 与 Agent 后训练',
    output: '文本生成、视觉理解、工具调用、GUI 与长视频任务',
    caveat: '不同尺寸并非完全同构；Qwen3-Max 等闭源型号只展示官方公开信息。',
    evolution: [
      { version: 'Qwen1.5', change: '建立现代 Dense 基线', effect: 'RoPE + RMSNorm + SwiGLU，多尺寸覆盖' },
      { version: 'Qwen2/2.5', change: '统一 GQA，引入 MoE 与专用模型', effect: '降低 KV cache，扩展代码/数学/多模态' },
      { version: 'Qwen3', change: '混合推理 + QK-Norm', effect: '同一模型切换快速回答与深度思考' },
      { version: 'Qwen3-Next', change: '线性/全注意力混合 + 512 专家', effect: '约 3B 激活参数承载 80B 容量' },
      { version: 'Qwen3-VL/3.5', change: '原生多模态 Agent', effect: '统一长视频、GUI、工具与推理' },
    ],
  },
  deepseek: {
    focus: '围绕“用更低推理成本获得更大模型容量”持续优化：MLA、细粒度 MoE、稀疏注意力与推理训练。',
    evidence: '论文、开放权重、官方技术报告',
    input: '文本；VL2 额外接入动态图像切片',
    representation: '128k BBPE；视觉分支使用 SigLIP',
    attention: 'MLA 低秩 KV 压缩 → DSA 稀疏检索 → 百万上下文压缩',
    ffn: 'DeepSeekMoE：细粒度路由专家 + 共享专家 + 无辅助损失均衡',
    position: '解耦 RoPE；128K → 1M 上下文',
    training: 'FP8 训练、MTP；GRPO/大规模 RL 形成 R1 长思维链',
    output: '通用生成、深度推理、代码 Agent 与长文档处理',
    caveat: 'R1 的主要创新在训练与推理范式，而不是更换 V3 的骨干网络。',
    evolution: [
      { version: 'V2', change: 'MLA + DeepSeekMoE', effect: '同时压缩 KV cache 与单 token 激活成本' },
      { version: 'V3', change: '671B/37B + MTP + FP8', effect: '扩大容量并降低训练、解码成本' },
      { version: 'R1', change: '在 V3 基座上强化推理', effect: '用 RL 诱导长思维链和自我校验' },
      { version: 'V3.1/3.2', change: '混合推理与 DSA', effect: '一个模型双模式，长文本注意力更稀疏' },
      { version: 'V4', change: '逐 token 压缩 + 1M 上下文', effect: 'Pro/Flash 分档兼顾能力与吞吐' },
    ],
  },
  llama: {
    focus: '从社区标准 Dense Transformer，演进到视觉适配器，再转向原生多模态 MoE 与超长上下文。',
    evidence: 'Meta 论文、模型卡与开放权重配置',
    input: '文本 → 图像 + 文本 → 原生多模态',
    representation: '32k → 128k tokenizer；视觉编码器与 early fusion',
    attention: 'MHA/GQA → GQA + 交叉注意力 → GQA + iRoPE',
    ffn: 'SwiGLU Dense → 共享专家 + 稀疏 MoE',
    position: 'RoPE → iRoPE（RoPE/NoPE 交错）；4K → 128K → 10M',
    training: '大规模预训练、指令微调、安全对齐；多模态联合训练',
    output: '通用生成、视觉理解与长上下文多模态任务',
    caveat: 'Llama 3.2 Vision 是“冻结文本骨干 + 视觉适配器”，Llama 4 才是 early-fusion 原生多模态。',
    evolution: [
      { version: 'Llama 2', change: 'Dense 开源基线', effect: '70B 使用 GQA，形成社区兼容标准' },
      { version: 'Llama 3/3.1', change: '扩大词表、数据与 Dense 规模', effect: '405B、128K，强化多语言与工具能力' },
      { version: 'Llama 3.2 Vision', change: '交叉注意力视觉适配器', effect: '保持文本权重，低风险加入图像理解' },
      { version: 'Llama 4', change: 'early fusion + MoE + iRoPE', effect: '17B 激活参数支持百万至千万上下文' },
    ],
  },
  mistral: {
    focus: '以推理效率为核心：滑动窗口、滚动 KV cache、开放 MoE，再扩展到视觉、代码与推理模型。',
    evidence: '论文、开放权重配置与官方模型卡',
    input: '文本；Pixtral/Small 3.1 加入图像',
    representation: 'SentencePiece/BPE；Pixtral-ViT 保留原始宽高比',
    attention: 'GQA + Sliding Window → 旗舰全局 GQA',
    ffn: 'SwiGLU Dense → top-2 稀疏 MoE 专家',
    position: 'RoPE；8K → 32/64K → 128/256K',
    training: '通用预训练，函数调用/FIM 专训，Magistral 长思维链后训练',
    output: '低延迟生成、代码补全、视觉理解、函数调用与推理',
    caveat: 'Mistral 产品线不是单一路线：Dense、MoE、视觉和代码模型长期并存。',
    evolution: [
      { version: 'Mistral 7B', change: 'SWA + rolling buffer', effect: '小模型以更低 KV 成本处理更长序列' },
      { version: 'Mixtral', change: 'top-2 开放 MoE', effect: '扩大模型容量而控制每 token 计算量' },
      { version: 'Large 2 / Small 3', change: '回到高质量 Dense 分档', effect: '用尺寸覆盖旗舰能力与低延迟部署' },
      { version: 'Pixtral / Codestral', change: '垂直能力分支', effect: '原生分辨率视觉与 FIM 代码补全' },
      { version: 'Magistral / Large 3', change: '推理训练 + 前沿 MoE', effect: '长思维链与约 41B 激活的大容量模型' },
    ],
  },
  kimi: {
    focus: '从长上下文产品能力，转向 MLA + 超大规模 MoE 的开放骨干，再加入长思维链和交错工具调用。',
    evidence: '开放权重、技术报告与官方模型卡；早期 Moonshot v1 闭源',
    input: '长文本；Kimi-VL 加入原生分辨率图像',
    representation: '自研 tokenizer；MoonViT 视觉编码器',
    attention: '闭源长上下文方案 → MLA 低秩 KV 压缩',
    ffn: 'SwiGLU + 384 路由专家，8 active + 1 共享专家',
    position: 'RoPE；128K → 256K',
    training: 'MuonClip 稳定 1T MoE 训练；Thinking 版强化 long CoT 与工具调用',
    output: '长文档、视觉推理、代码与 Agent 工具链',
    caveat: '“200 万字”是产品侧字符口径，不能直接等同于 token 上下文长度。',
    evolution: [
      { version: 'Moonshot v1', change: '产品级超长上下文', effect: '以长文档问答建立差异化，但架构闭源' },
      { version: 'Kimi-VL-A3B', change: 'MoonViT + 小激活 MoE', effect: '原生分辨率视觉和可切换思考模式' },
      { version: 'Kimi K2', change: '1T/32B MoE + MLA', effect: '用巨大专家容量与压缩 KV 支撑 Agent' },
      { version: 'K2 Thinking', change: 'long CoT + 交错工具调用', effect: '从单轮生成走向持续规划和执行' },
    ],
  },
  minimax: {
    focus: '最值得研究的是注意力路线反复：线性注意力 → 全注意力 → 稀疏注意力，体现质量、延迟与长上下文的权衡。',
    evidence: '论文、开放权重与官方技术报告',
    input: '文本 → 原生图文多模态',
    representation: 'tokenizer；M3 接入多模态编码',
    attention: '7:1 Lightning/Softmax 混合 → Full Attention → MSA 稀疏注意力',
    ffn: 'MoE：456B/45.9B → 230B/10B → 428B',
    position: 'Softmax 层使用 RoPE；最长 1M–4M',
    training: '大规模预训练；M1 使用 CISPO 强化长思维链；Agent/代码后训练',
    output: '超长文本、推理、代码 Agent 与多模态任务',
    caveat: 'M2 回归全注意力说明线性复杂度并不自动等于更好的端到端 Agent 质量。',
    evolution: [
      { version: 'Text-01', change: 'Lightning 混合注意力', effect: '以 7:1 线性/Softmax 层覆盖百万上下文' },
      { version: 'M1', change: '在线性骨干上做推理 RL', effect: '验证长上下文骨干也能承载长思维链' },
      { version: 'M2/2.1', change: '回归 Full Attention，缩小激活量', effect: '优先 Agent、代码质量与部署效率' },
      { version: 'M3', change: 'MSA + 原生多模态', effect: '重新以稀疏机制解决百万上下文吞吐' },
    ],
  },
  glm: {
    focus: '从 GLM 自回归填空预训练和 Dense 小模型，演进到面向 Agent/Reasoning/Coding 的细粒度 MoE 与稀疏注意力。',
    evidence: '开放权重配置、技术报告；部分旗舰型号闭源',
    input: '文本；V 系列接入图像、视频和文档',
    representation: 'tokenizer + 视觉编码器',
    attention: 'GQA → GQA + partial RoPE + QK-Norm → DSA',
    ffn: 'SwiGLU Dense → 细粒度 MoE + 共享专家 + loss-free balancing',
    position: 'RoPE / partial RoPE；128K → 200K',
    training: 'GLM 填空式目标；ARC 后训练；长思维链、多模态与 Agent 强化',
    output: '通用对话、代码、推理、工具调用和视觉 Agent',
    caveat: 'GLM-4 旗舰与开放的 GLM-4-9B 不是同一规模，页面会分别标注证据边界。',
    evolution: [
      { version: 'GLM-4/4V', change: 'Dense GQA + 视觉分支', effect: '建立开放 9B 基线与图文理解能力' },
      { version: 'GLM-4.5', change: '355B/32B 细粒度 MoE', effect: '以更深网络、QK-Norm 和 MTP 服务 ARC' },
      { version: 'GLM-4.6', change: '延长到约 200K', effect: '保持骨干，强化代码和 Agent 稳定性' },
      { version: 'GLM-4.5V', change: 'MoE 基座上的多模态推理', effect: '统一图像、视频、文档与长思维链' },
      { version: 'GLM-5', change: '744B + DSA', effect: '以稀疏注意力面向 Agentic Engineering' },
    ],
  },
  grok: {
    focus: '公开可研究的核心是 Grok-1 的大规模 top-2 MoE；后续版本更多体现系统级推理、检索和多 Agent 演化。',
    evidence: 'Grok-1 开放权重；后续主要为官方产品信息',
    input: '文本 → 图像 + 实时网络与工具输入',
    representation: 'Grok-1 tokenizer；后续细节未公开',
    attention: 'Grok-1: 48Q/8KV 的 GQA；后续未知',
    ffn: 'Grok-1: 8 专家 top-2 MoE；后续未知',
    position: 'Grok-1: RoPE；8K → 已公开产品 256K',
    training: '预训练 → 推理强化学习 → 工具/检索/多 Agent 后训练',
    output: '对话、视觉理解、实时检索、代码与多 Agent 推理',
    caveat: '除 Grok-1/开放权重版本外，不把产品能力反推成具体 Transformer 结构。',
    evolution: [
      { version: 'Grok-1', change: '314B top-2 MoE', effect: '公开了 8 专家、GQA、64 层的大模型基线' },
      { version: 'Grok-1.5/2', change: '长上下文与视觉', effect: '从纯基座走向多模态产品模型' },
      { version: 'Grok-3', change: 'Think / Big Brain', effect: '重点转向 test-time compute 与推理模式' },
      { version: 'Grok-4/4.1', change: '工具、检索与多 Agent', effect: '模型成为可持续执行任务的系统组件' },
      { version: 'Grok-4.5', change: '编码与知识工作', effect: '进一步面向生产级 Agent 工作流' },
    ],
  },
  seed: {
    focus: '闭源豆包与开放 Seed-OSS 双线：可研究的结构证据集中在 Dense 超长上下文模型，旗舰 MoE 只讨论公开能力。',
    evidence: 'Seed-OSS 模型卡与官方发布；豆包旗舰架构未公开',
    input: '文本 → 图像/视频等多模态输入',
    representation: 'Seed-OSS tokenizer；闭源多模态编码器未知',
    attention: 'Seed-OSS: GQA；闭源旗舰未知',
    ffn: 'Seed-OSS: SwiGLU Dense；旗舰仅确认 MoE',
    position: 'Seed-OSS: RoPE、512K；旗舰约 256K 产品上下文',
    training: '大规模预训练、可控 thinking budget、多阶段 RL 与多模态后训练',
    output: '长文档、深度思考、多模态理解与生产力 Agent',
    caveat: '对于 Seed 1.x/2.x，不展示专家数、层数或注意力类型等未公开字段。',
    evolution: [
      { version: 'Doubao-pro', change: '闭源对话与长上下文', effect: '先建立大规模产品服务能力' },
      { version: 'Seed-OSS-36B', change: '开放 Dense 512K 基线', effect: '提供可研究的 GQA/RoPE/SwiGLU 架构' },
      { version: 'Seed 1.5/1.6', change: 'MoE + thinking + 多模态', effect: '从对话模型扩展为推理型旗舰' },
      { version: 'Seed 2.0/2.1', change: '生产级多模态 Agent', effect: '强化真实任务、工具和复杂工作流' },
    ],
  },
  chatgpt: {
    focus: '内部参数长期闭源，学习重点应放在系统范式：单模态生成 → 原生全模态 → test-time compute → 自动路由与 Agent。',
    evidence: 'OpenAI 技术报告、系统卡与产品文档；内部骨干未知',
    input: '文本 → 图像/音频/视频 → 工具与计算机环境',
    representation: '公开 tokenizer 接口；内部多模态编码方式未完整披露',
    attention: '未公开；不采用未经证实的参数量或 MoE 传闻',
    ffn: '未公开',
    position: '产品上下文从 4K/16K 扩展到 128K、1M 与更长',
    training: '预训练 + 指令对齐/RLHF → 推理 RL → 自适应 reasoning effort',
    output: '对话、原生语音/视觉、代码、工具调用与计算机操作',
    caveat: '“GPT-4 是 MoE”等说法没有官方确认，只能作为传闻，不能放入确定架构图。',
    evolution: [
      { version: 'GPT-3.5/4', change: '对话对齐与多模态输入', effect: '从语言基座变成通用助手' },
      { version: 'GPT-4o', change: '端到端原生全模态', effect: '降低语音往返延迟，统一跨模态交互' },
      { version: 'o1/o3/o4', change: 'test-time compute', effect: '用推理 token 换取数学、代码和规划能力' },
      { version: 'GPT-5/5.1', change: '快速/思考自动路由', effect: '系统按任务动态分配推理预算' },
      { version: 'GPT-5.2/5.6', change: 'Agent、可调 effort 与分档', effect: '从模型 API 演进为复杂工作执行层' },
    ],
  },
  claude: {
    focus: '架构闭源，最清晰的演化发生在对齐、上下文、可控思考、计算机使用与长程 Agent 系统层。',
    evidence: 'Anthropic 模型卡、系统卡与官方文档；网络内部未知',
    input: '文本 / 高分辨率图像 / 工具和计算机环境',
    representation: '自研 tokenizer（4.7/5 代更新）；视觉编码细节未公开',
    attention: '未公开',
    ffn: '未公开',
    position: '200K → 1M 上下文；具体位置编码未知',
    training: 'Constitutional AI + RLHF/RLAIF → extended/adaptive thinking → Agent 强化',
    output: '知识工作、代码、视觉、computer use 与长程自主任务',
    caveat: 'Haiku/Sonnet/Opus/Fable 是能力和成本档位，不等价于公开的参数规模。',
    evolution: [
      { version: 'Claude 3', change: 'Haiku/Sonnet/Opus 三档 + 视觉', effect: '形成统一能力/成本产品梯度' },
      { version: '3.5/3.7', change: '代码、computer use、extended thinking', effect: '从回答问题走向操作软件和深度推理' },
      { version: 'Claude 4/4.5', change: 'adaptive thinking + effort', effect: '按任务动态控制思考而非固定预算' },
      { version: '4.7/4.8/Sonnet 5', change: '1M、长程 Agent、tokenizer 更新', effect: '支持更长工作轨迹和高效工具循环' },
      { version: 'Fable 5', change: '旗舰长程任务档位', effect: '面向最难推理与自主执行场景' },
    ],
  },
  gemini: {
    focus: '原生多模态与超长上下文是主线，随后加入可控思考、工具调用和长程子 Agent 编排。',
    evidence: 'Google/DeepMind 技术报告、模型卡与开发者文档',
    input: '文本 / 图像 / 音频 / 视频 / PDF / 工具环境',
    representation: '原生多模态表示；SentencePiece；内部细节仅部分公开',
    attention: '1.5 确认稀疏 MoE；后续具体注意力和专家配置未公开',
    ffn: '内部 MoE 细节未公开',
    position: '1M–2M 长上下文；具体位置编码未知',
    training: '多模态预训练 + RLHF/大规模 RL → thinking budget → Agent/工具训练',
    output: '跨模态理解、代码、搜索/地图/计算机工具与长程 Agent',
    caveat: 'Gemini 3.5 当前公开的是 Flash；不能把“即将发布”的 Pro 能力写成既成事实。',
    evolution: [
      { version: 'Gemini 1.5', change: '稀疏 MoE + 百万上下文', effect: '长视频、长文档进入统一多模态窗口' },
      { version: 'Gemini 2.0/2.5', change: 'thinking budget + 原生工具', effect: '推理预算可控，模型开始直接行动' },
      { version: 'Gemini 3/3.1', change: '推理与 Agent 编排', effect: '强化代码、规划和复杂工具链' },
      { version: 'Gemini 3.5 Flash', change: '长程任务 + 子 Agent', effect: '在 Flash 延迟/成本档位提供前沿 Agent 能力' },
    ],
  },
}
