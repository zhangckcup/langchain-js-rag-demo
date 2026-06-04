# AI Agent 框架对比示例项目

本项目展示了四种主流 TypeScript AI Agent 框架的基础用法，便于初学者理解和学习。

## 支持的框架

1. **OpenAI Agents SDK** - OpenAI 官方 Agent 开发框架
2. **LangChain.js** - 最流行的 LLM 应用开发框架
3. **Vercel AI SDK** - 统一多模型接口的 SDK
4. **Mastra** - TypeScript 原生的 AI Agent 框架

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env`，并配置你的 API Key：

```bash
cp .env.example .env
```

编辑 `.env` 文件，添加你的 API Key：

```env
OPENAI_API_KEY=your-openai-api-key
# 其他框架可以复用 OpenAI Key，或使用各自的 Key
```

### 3. 运行示例

每个框架都有独立的示例文件：

```bash
# 运行 OpenAI Agents SDK 示例
npm run openai-agent

# 运行 LangChain.js 示例
npm run langchain-agent

# 运行 Vercel AI SDK 示例
npm run vercel-ai-agent

# 运行 Mastra 示例
npm run mastra-agent
```

## 示例说明

每个示例都包含：
- 基础的 Agent 创建
- 工具定义
- Agent 执行
- 流式输出展示

## 环境要求

- Node.js >= 18.x
- TypeScript >= 5.x
- OpenAI API Key（或支持的模型 API Key）
