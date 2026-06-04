# 快速开始指南

本指南将帮助你快速运行四个 TypeScript AI Agent 框架的基础示例。

## 前置要求

- Node.js >= 18.x（推荐 20.x 或更高版本）
- npm 或 yarn 包管理器
- OpenAI API Key（或其他支持的模型 API Key）

## 快速开始

### 1. 安装依赖

```bash
npm install
```

如果安装过程中遇到问题，可以尝试：

```bash
# 清理缓存后重新安装
npm cache clean --force
npm install --legacy-peer-deps
```

### 2. 配置 API Key

复制环境变量模板并编辑：

```bash
cp .env.example .env
```

编辑 `.env` 文件，将 `your_openai_api_key_here` 替换为你的实际 API Key：

```env
OPENAI_API_KEY=sk-xxxxxx...你的真实API Key
```

获取 OpenAI API Key：[https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### 3. 运行示例

#### 运行 OpenAI Agents SDK 示例

```bash
npm run openai-agent
```

这个示例展示了如何使用 OpenAI Agents SDK 创建一个基础的 Agent，包括：
- 手动实现工具调用循环
- 定义天气查询和计算器工具
- 处理 Agent 的思考过程

#### 运行 LangChain.js 示例

```bash
npm run langchain-agent
```

这个示例展示了如何使用 LangChain.js 创建 Agent，包括：
- 使用 AgentExecutor 执行工具调用
- 从 LangChain Hub 拉取提示模板
- 配置详细的日志输出

#### 运行 Vercel AI SDK 示例

```bash
npm run vercel-ai-agent
```

这个示例展示了如何使用 Vercel AI SDK 创建 Agent，包括：
- 使用 `generateText()` 非流式生成
- 使用 `streamText()` 流式生成
- 统一的工具定义方式

#### 运行 Mastra 示例

```bash
npm run mastra-agent
```

这个示例展示了如何使用 Mastra 创建 Agent，包括：
- 使用 TypeScript 原生的 API 设计
- 工作流式的工具定义
- Agent 的流式和非流式执行

## 示例包含的功能

每个示例都包含以下功能：

1. **天气查询工具** - 演示如何让 Agent 调用外部 API
2. **计算器工具** - 演示如何处理数学运算
3. **时间查询工具** - 演示获取系统信息
4. **搜索工具**（部分示例） - 演示模拟搜索功能

## 预期输出

运行每个示例后，你应该看到类似以下输出：

```
==================================================
📝 用户输入: 北京今天的天气怎么样？
==================================================

--- 第 1 轮对话 ---

🔧 检测到工具调用请求
📦 工具: get_weather
📥 参数: {"location":"北京"}
[工具调用] 获取 北京 的天气...
📤 结果: 北京 今天天气晴朗，温度 25°C，湿度 60%

--- 第 2 轮对话 ---

✅ Agent 任务完成

💬 最终回复: 北京今天的天气晴朗，温度25°C，湿度60%，非常适合外出活动！

==================================================
```

## 常见问题

### 1. API Key 无效

**错误**: `Incorrect API key provided`

**解决**: 检查 `.env` 文件中的 API Key 是否正确，是否有空格或引号。

### 2. 模型不支持

**错误**: `The model gpt-4o does not exist`

**解决**: 检查你使用的模型名称是否正确，或更换为可用的模型（如 `gpt-3.5-turbo`）。

### 3. 工具调用失败

**错误**: `Tool call failed`

**解决**: 检查工具的参数是否正确，API 是否可访问。

### 4. 依赖安装失败

**问题**: npm 安装依赖时报错

**解决**:
```bash
# 方法1: 使用官方 npm 仓库
npm config set registry https://registry.npmjs.org/
npm install

# 方法2: 忽略 peer dependency 警告
npm install --legacy-peer-deps

# 方法3: 清理后重试
rm -rf node_modules package-lock.json
npm install
```

## 下一步

1. **修改代码**: 尝试修改示例中的工具和提示词
2. **添加功能**: 为 Agent 添加更多工具
3. **阅读文档**: 查看各框架的官方文档深入学习
4. **构建项目**: 使用你喜欢的框架开发自己的 Agent 应用

## 相关资源

- [OpenAI Agents SDK 文档](https://github.com/openai/openai-agents-node)
- [LangChain.js 文档](https://js.langchain.com/)
- [Vercel AI SDK 文档](https://sdk.vercel.ai/)
- [Mastra 文档](https://mastra.ai/docs)

## 技术支持

如果遇到问题：
1. 查看终端输出的错误信息
2. 检查 API Key 配置
3. 确认网络连接正常
4. 查阅官方文档
