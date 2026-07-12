import { defineConfig } from 'vitepress'

// GitHub Pages base path. If deploying to https://<user>.github.io/<repo>/,
// set base to '/<repo>/'. Override via DOCS_BASE env var in CI if the repo
// name differs. Default assumes repo name "awesome-llm-architecture".
const base = process.env.DOCS_BASE || '/awesome-llm-architecture/'

const vendorSidebar = [
  { text: 'Qwen 通义千问', link: '/models/qwen' },
  { text: 'DeepSeek 深度求索', link: '/models/deepseek' },
  { text: 'Seed 字节跳动', link: '/models/seed' },
  { text: 'Kimi 月之暗面', link: '/models/kimi' },
  { text: 'GLM 智谱', link: '/models/glm' },
  { text: 'MiniMax', link: '/models/minimax' },
  { text: 'ChatGPT / GPT (OpenAI)', link: '/models/chatgpt' },
  { text: 'Claude (Anthropic)', link: '/models/claude' },
  { text: 'Gemini (Google)', link: '/models/gemini' },
  { text: 'Llama (Meta)', link: '/models/llama' },
  { text: 'Mistral', link: '/models/mistral' },
  { text: 'Grok (xAI)', link: '/models/grok' },
]

export default defineConfig({
  base,
  title: 'LLM 架构演进图鉴',
  description: '主流大语言模型的架构细节、版本演变与训练方式 / A field guide to mainstream LLM architectures',
  lastUpdated: true,
  cleanUrls: true,
  vite: {
    // Keep the local dev server private. In particular, disabling CORS blocks
    // unrelated websites from reading local project files through the server.
    server: { host: '127.0.0.1', cors: false },
  },

  head: [
    ['meta', { name: 'theme-color', content: '#3c8772' }],
  ],

  themeConfig: {
    search: { provider: 'local' },
    nav: [
      { text: '首页', link: '/' },
      { text: '模型', link: '/models/qwen' },
      { text: '研究指南', link: '/research-guide' },
      { text: '术语', link: '/concepts' },
      { text: 'GitHub', link: 'https://github.com/yang-ze-kang/awesome-llm-architecture' },
    ],
    sidebar: [
      {
        text: '总览',
        items: [
          { text: '首页 / 对比总表', link: '/' },
          { text: '架构研究指南', link: '/research-guide' },
          { text: '架构术语表', link: '/concepts' },
        ],
      },
      {
        text: '模型厂商',
        items: vendorSidebar,
      },
    ],
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    darkModeSwitchLabel: '外观',
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '菜单',
  },
})
