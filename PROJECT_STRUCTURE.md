# 项目文件清单

本文档列出了为 TypeScript AI Agent 框架对比示例项目创建的所有文件。

## 项目结构

```
LangChainJsNew/
├── src/                           # 示例代码目录
│   ├── 01-openai-agents-sdk.ts    # OpenAI Agents SDK 示例
│   ├── 02-langchain-agent.ts       # LangChain.js 示例
│   ├── 03-vercel-ai-sdk.ts         # Vercel AI SDK 示例
│   └── 04-mastra-agent.ts          # Mastra 示例
├── .env                            # 环境变量配置（需填写 API Key）
├── .env.example                     # 环境变量模板
├── tsconfig.json                   # TypeScript 配置文件
├── package.json                    # 项目依赖配置
├── README_AGENTS.md               # 英文使用说明
├── AGENTS_GUIDE.md                # 详细学习指南
└── QUICKSTART.md                  # 快速开始指南
```

## 文件说明

### 1. 示例代码

#### [src/01-openai-agents-sdk.ts](src/01-openai-agents-sdk.ts)
**OpenAI Agents SDK 基础示例**

包含内容：
- OpenAI 客户端初始化
- 手动实现工具调用循环
- 天气查询工具
- 计算器工具
- 简单的 Agent 执行逻辑

核心概念：
- 底层工具调用机制
- 消息历史管理
- 迭代执行控制

运行命令：`npm run openai-agent`

#### [src/02-langchain-agent.ts](src/02-langchain-agent.ts)
**LangChain.js Agent 基础示例**

包含内容：
- ChatOpenAI 模型初始化
- 使用 createOpenAI ToolsAgent 创建 Agent
- 从 LangChain Hub 拉取提示模板
- AgentExecutor 执行器
- 多个实用工具定义

核心概念：
- AgentExecutor 执行模式
- LangChain Hub 提示工程
- 工具的 schema 定义

运行命令：`npm run langchain-agent`

#### [src/03-vercel-ai-sdk.ts](src/03-vercel-ai-sdk.ts)
**Vercel AI SDK 基础示例**

包含内容：
- OpenAI 模型初始化
- 使用 tool() 函数定义工具
- generateText() 非流式生成
- streamText() 流式生成
- 完整的工具调用流程

核心概念：
- 统一的工具定义 API
- 流式与非流式输出
- 多步工具调用

运行命令：`npm run vercel-ai-agent`

#### [src/04-mastra-agent.ts](src/04-mastra-agent.ts)
**Mastra Agent 基础示例**

包含内容：
- 使用 createTool() 创建工具
- Agent 类初始化
- TypeScript 原生的 API 设计
- generate() 和 stream() 方法
- 完整的 Agent 执行示例

核心概念：
- TypeScript 类型安全
- Agent 类的使用方式
- 流式和非流式执行

运行命令：`npm run mastra-agent`

### 2. 配置文件

#### [package.json](package.json)
项目依赖配置，包含：
- 四个框架的依赖
- npm scripts 定义
- 项目元数据

关键依赖：
- `langchain` - LangChain.js 核心
- `openai` - OpenAI 官方 SDK
- `ai` - Vercel AI SDK
- `@mastra/core` - Mastra 核心
- `zod` - Schema 验证
- `tsx` - TypeScript 执行器

#### [tsconfig.json](tsconfig.json)
TypeScript 编译配置：
- ES2022 目标
- ESNext 模块
- 严格类型检查
- 支持 ESM

### 3. 环境配置

#### [.env](.env)
环境变量配置（需填写实际值）：
```
OPENAI_API_KEY=your_openai_api_key_here
```

⚠️ **注意**：这个文件包含敏感信息，请勿提交到版本控制系统！

#### [.env.example](.env.example)
环境变量模板，包含：
- OpenAI API Key 配置说明
- 其他可选的 API Key
- 配置说明和提示

### 4. 文档文件

#### [README_AGENTS.md](README_AGENTS.md)
英文项目说明，包含：
- 项目简介
- 支持的框架列表
- 安装和运行说明
- 环境要求

#### [AGENTS_GUIDE.md](AGENTS_GUIDE.md)
详细学习指南，包含：
- 统一概念解释
- 各框架核心代码结构
- API 对比分析
- 特点总结
- 学习路径建议

推荐阅读顺序：
1. 统一概念
2. OpenAI Agents SDK
3. LangChain.js
4. Vercel AI SDK
5. Mastra
6. 对比总结

#### [QUICKSTART.md](QUICKSTART.md)
快速开始指南，包含：
- 前置要求
- 详细安装步骤
- 配置说明
- 运行命令
- 预期输出
- 常见问题解答
- 下一步建议

## 使用建议

### 初次学习

1. **阅读文档顺序**：
   - QUICKSTART.md（快速开始）
   - AGENTS_GUIDE.md（深入理解）

2. **运行示例顺序**：
   - Vercel AI SDK（最简单）
   - OpenAI Agents SDK（最底层）
   - LangChain.js（最强大）
   - Mastra（最新）

3. **学习重点**：
   - 理解工具调用的基本流程
   - 掌握各框架的工具定义方式
   - 了解 Agent 的执行循环

### 深入学习

1. **选择一个框架深入**：
   - 根据你的技术栈选择
   - 阅读框架官方文档
   - 构建实际项目

2. **添加复杂功能**：
   - 多 Agent 协作
   - 记忆和上下文
   - RAG 集成

3. **性能优化**：
   - 缓存策略
   - 并发处理
   - 错误处理

## 依赖版本

以下是推荐的关键依赖版本（已在 package.json 中配置）：

```json
{
  "langchain": "^0.3.0",
  "openai": "^4.67.0",
  "ai": "^3.4.0",
  "@ai-sdk/openai": "^0.0.0",
  "@mastra/core": "^0.0.0",
  "zod": "^3.23.8",
  "tsx": "^4.19.0",
  "typescript": "^5.7.0"
}
```

## 下一步

1. ✅ 阅读本文档了解项目结构
2. ✅ 按照 QUICKSTART.md 配置环境
3. ✅ 运行各个框架的示例
4. ✅ 阅读 AGENTS_GUIDE.md 深入理解
5. ✅ 选择框架开始开发你的 Agent

祝你学习愉快！🎉
