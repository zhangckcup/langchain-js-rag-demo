# TypeScript AI Agent 框架学习指南

本指南帮助你理解四个主流 AI Agent 框架的基础代码结构和核心概念。

## 目录

1. [统一概念](#统一概念)
2. [OpenAI Agents SDK](#openai-agents-sdk)
3. [LangChain.js](#langchainjs)
4. [Vercel AI SDK](#vercel-ai-sdk)
5. [Mastra](#mastra)
6. [对比总结](#对比总结)

---

## 统一概念

在开始之前，所有框架都包含以下核心概念：

### 1. 模型 (Model)
- 调用 AI 大模型处理输入
- 负责理解和生成回复
- 所有框架都支持多种模型

### 2. 工具 (Tools)
- Agent 与外部世界交互的方式
- 让 AI 能够执行具体任务（查询天气、计算等）
- 通常使用 Zod schema 定义参数

### 3. Agent
- 核心抽象，代表一个 AI 助手
- 结合模型、工具和指令
- 负责理解输入、决定是否使用工具、生成回复

### 4. 执行循环
```
用户输入 → Agent 分析 → 需要工具? 
  ├─ 是 → 执行工具 → 返回结果 → 继续分析
  └─ 否 → 返回最终回复
```

---

## OpenAI Agents SDK

**文件**: [src/01-openai-agents-sdk.ts](src/01-openai-agents-sdk.ts)

### 核心代码结构

```typescript
// 1. 初始化客户端
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// 2. 定义工具（使用 Zod schema）
const tools = [
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description: '获取天气',
      parameters: z.object({
        location: z.string().describe('城市名称'),
      }),
    },
  },
];

// 3. 工具执行映射
const toolExecutors = {
  get_weather: async (args) => { /* 执行逻辑 */ },
};

// 4. 核心执行循环
const response = await client.chat.completions.create({
  model: 'gpt-4o',
  messages: [...],
  tools,
});

// 5. 处理工具调用
if (response.message.tool_calls) {
  for (const toolCall of response.message.tool_calls) {
    const result = await toolExecutors[toolCall.function.name](
      JSON.parse(toolCall.function.arguments)
    );
  }
}
```

### 特点
- ✅ 最简洁直接
- ✅ 底层控制
- ✅ 易于理解
- ❌ 需要自己实现执行循环

### 适合场景
- 学习 Agent 基础概念
- 需要精细控制的场景
- 快速原型开发

---

## LangChain.js

**文件**: [src/02-langchain-agent.ts](src/02-langchain-agent.ts)

### 核心代码结构

```typescript
// 1. 初始化模型
const model = new ChatOpenAI({ modelName: 'gpt-4o' });

// 2. 定义工具
const tools = [
  {
    name: 'get_weather',
    description: '获取天气',
    schema: z.object({ location: z.string() }),
    func: async ({ location }) => { /* 逻辑 */ },
  },
];

// 3. 创建 Agent
const agent = await createOpenAI ToolsAgent({
  llm: model,
  tools,
  prompt: await pull('hwchase17/openai-tools-agent'),
});

// 4. 创建执行器
const agentExecutor = new AgentExecutor({
  agent,
  tools,
  verbose: true,
});

// 5. 执行
const result = await agentExecutor.invoke({ input: '用户问题' });
```

### 特点
- ✅ 模块化设计
- ✅ 丰富的内置功能
- ✅ 复杂工作流支持
- ❌ 学习曲线较陡
- ❌ 相对冗长

### 适合场景
- 企业级应用
- 复杂工作流
- 需要与其他系统集成

---

## Vercel AI SDK

**文件**: [src/03-vercel-ai-sdk.ts](src/03-vercel-ai-sdk.ts)

### 核心代码结构

```typescript
// 1. 初始化模型
const model = openai('gpt-4o');

// 2. 定义工具
const weatherTool = tool({
  description: '获取天气',
  parameters: z.object({ location: z.string() }),
  execute: async ({ location }) => { /* 逻辑 */ },
});

// 3. 生成文本（核心 API）
const result = await generateText({
  model,
  system: '你是助手',
  prompt: '用户问题',
  tools: [weatherTool],
  maxSteps: 5,
});

// 4. 获取结果
console.log(result.text);
```

### 特点
- ✅ API 简洁优雅
- ✅ 流式输出支持
- ✅ 多模型统一接口
- ✅ Next.js 集成优秀
- ❌ 更偏向 Web 开发

### 适合场景
- Web 应用开发
- 需要流式输出的场景
- 多模型切换

---

## Mastra

**文件**: [src/04-mastra-agent.ts](src/04-mastra-agent.ts)

### 核心代码结构

```typescript
// 1. 定义工具
const getWeatherTool = createTool({
  name: 'get_weather',
  description: '获取天气',
  inputSchema: z.object({ location: z.string() }),
  execute: async ({ location }) => { /* 逻辑 */ },
});

// 2. 创建 Agent
const agent = new Agent({
  name: '小智',
  model: { provider: 'openai', name: 'gpt-4o' },
  instructions: '你是...',
  tools: [getWeatherTool],
});

// 3. 执行
const response = await agent.generate('用户问题');

// 4. 流式执行
const stream = await agent.stream('用户问题');
for await (const chunk of stream.textStream) {
  process.stdout.write(chunk);
}
```

### 特点
- ✅ TypeScript 原生
- ✅ 类型安全
- ✅ 工作流支持
- ✅ 现代化设计
- ❌ 框架较新
- ❌ 社区较小

### 适合场景
- TypeScript 团队
- 需要强类型保证
- 现代化技术栈

---

## 对比总结

### 1. API 复杂度

| 框架 | 复杂度 | 代码量 | 学习曲线 |
|------|--------|--------|----------|
| OpenAI Agents SDK | 低 | 中 | 平缓 |
| LangChain.js | 高 | 多 | 陡峭 |
| Vercel AI SDK | 低 | 少 | 平缓 |
| Mastra | 中 | 中 | 中等 |

### 2. 功能特性

| 特性 | OpenAI SDK | LangChain | Vercel | Mastra |
|------|------------|-----------|--------|--------|
| 工具定义 | 手动 | DynamicStructuredTool | tool() | createTool() |
| Agent 抽象 | 无 | AgentExecutor | 无 | Agent 类 |
| 流式输出 | 手动实现 | 支持 | 原生支持 | 支持 |
| 多 Agent | Handoffs | LangGraph | 手动 | Workflow |
| 类型安全 | 基础 | 基础 | 好 | 优秀 |

### 3. 执行方式

**OpenAI Agents SDK**
```typescript
// 手动循环
const response = await client.chat.completions.create({...});
if (response.message.tool_calls) {
  // 自己处理工具调用
}
```

**LangChain.js**
```typescript
// 使用 AgentExecutor
const executor = new AgentExecutor({ agent, tools });
await executor.invoke({ input: '...' });
```

**Vercel AI SDK**
```typescript
// generateText 一次完成
const result = await generateText({ model, prompt, tools });
```

**Mastra**
```typescript
// Agent.generate 或 Agent.stream
const response = await agent.generate('...');
```

### 4. 工具定义对比

**OpenAI SDK**
```typescript
{
  type: 'function',
  function: {
    name: 'get_weather',
    parameters: z.object({ location: z.string() }),
  },
}
```

**LangChain**
```typescript
{
  name: 'get_weather',
  schema: z.object({ location: z.string() }),
  func: async ({ location }) => {...},
}
```

**Vercel SDK**
```typescript
tool({
  parameters: z.object({ location: z.string() }),
  execute: async ({ location }) => {...},
})
```

**Mastra**
```typescript
createTool({
  name: 'get_weather',
  inputSchema: z.object({ location: z.string() }),
  execute: async ({ location }) => {...},
})
```

---

## 快速开始建议

### 第一步：理解概念
1. 阅读上述统一概念
2. 运行最简单的示例（Vercel AI SDK）
3. 理解工具调用的基本流程

### 第二步：深入学习
根据你的需求选择：

**想要简单快速?**
→ Vercel AI SDK 或 OpenAI Agents SDK

**想要功能强大?**
→ LangChain.js

**想要 TypeScript 最佳实践?**
→ Mastra

### 第三步：实践项目
1. 修改示例代码
2. 添加自定义工具
3. 组合多个 Agent
4. 添加记忆功能

---

## 下一步

- 查看 [README_AGENTS.md](README_AGENTS.md) 了解如何运行
- 阅读各框架的官方文档
- 尝试修改示例代码
- 构建自己的 Agent 应用

祝你学习愉快！🎉
