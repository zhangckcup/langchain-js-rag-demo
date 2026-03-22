# LangChain JavaScript Quickstart - Latest Version 1.x with DeepSeek

This is a complete quickstart example for LangChain JavaScript using the latest **version 1.x** with the new modular package structure and **DeepSeek** as the model provider.

## 📦 What's New in LangChain 1.x

- **Modular Package Structure**: Split into `@langchain/*` packages
- **Improved Agent API**: Better tool integration and memory management  
- **LangGraph Integration**: Built-in support for complex workflows
- **Unified Python/JS Documentation**: Consistent experience across languages
- **DeepSeek Integration**: Official support for DeepSeek models via `@langchain/deepseek`
- **Full RAG Support**: Complete Retrieval-Augmented Generation capabilities

## 🚀 Getting Started

### 1. Prerequisites

- Node.js 18+ (ESM support required)
- npm or yarn

### 2. Installation

```bash
# Clone or create this project
git clone your-repo-url
cd langchain-quickstart

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Add your API keys to .env
```

### 3. Environment Setup

Edit the `.env` file and add your **DeepSeek API key**:

```env
DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxxxx
```

You can get a DeepSeek API key from [DeepSeek Platform](https://platform.deepseek.com/).

For RAG functionality, you have multiple embedding options:

#### **Option A: Doubao Embeddings (Recommended for Chinese)**
```env
DOUBAO_API_KEY=your_doubao_api_key_here
```
- Uses `doubao-embedding-vision-251215` model
- Excellent Chinese language support
- Get API key from ByteDance platform

#### **Option B: ZhipuAI Embeddings (Alternative for Chinese)**
```env
ZHIPUAI_API_KEY=your_zhipuai_api_key_here
```
- Free embedding service with good Chinese optimization
- Get API key from [ZhipuAI Platform](https://open.bigmodel.cn/)

#### **Option C: OpenAI Embeddings (International)**
```env
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxx
```
- Stable and widely supported
- Requires paid OpenAI account

### 4. Run the Examples

```bash
# Run the full agent example with memory and structured output
npm start

# Run the basic RAG example (uses ZhipuAI by default)
npm run rag

# Run the Doubao embeddings RAG example
node doubao-rag-example.js

# Or run directly with Node.js
node index.js
node rag-example.js
```

## 🏗️ Project Structure

- **`package.json`**: Uses latest `@langchain/*` packages including `@langchain/deepseek`
- **`index.js`**: Main quickstart examples with DeepSeek integration
  - Full agent with memory, tools, and structured output
  - Basic agent example for simple use cases
- **`rag-example.js`**: Complete RAG implementation examples
  - 2-Step RAG (simple and efficient)
  - Agentic RAG (flexible and powerful)
- **`.env.example`**: Environment variable template for DeepSeek

## 🔧 Key Features Demonstrated

### 1. DeepSeek Model Integration
```javascript
import { ChatDeepSeek } from "@langchain/deepseek";

const model = new ChatDeepSeek({
  model: "deepseek-chat", // or "deepseek-reasoner" for reasoning tasks
  temperature: 0.5,
  timeout: 10000,
  maxTokens: 1000,
});
```

### 2. Modern Tool API
```javascript
const getWeather = tool(
  ({ city }) => `It's always sunny in ${city}!`,
  {
    name: "get_weather_for_location",
    description: "Get the weather for a given city",
    schema: z.object({
      city: z.string().describe("The city to get the weather for"),
    }),
  }
);
```

### 3. Advanced Agent Creation
```javascript
const agent = createAgent({
  model,
  systemPrompt: systemPrompt,
  tools: [getUserLocation, getWeather],
  responseFormat,
  checkpointer,
});
```

### 4. Memory Management
```javascript
const checkpointer = new MemorySaver();
// Maintains conversation state across interactions
```

### 5. Structured Output
```javascript
const responseFormat = z.object({
  punny_response: z.string(),
  weather_conditions: z.string().optional(),
});
```

### 6. RAG Integration (Retrieval-Augmented Generation)

LangChain provides two main RAG architectures:

#### **2-Step RAG**
- Simple retrieval followed by generation
- Predictable latency and straightforward implementation
- Ideal for FAQ systems and documentation bots

#### **Agentic RAG**
- LLM decides when and how to retrieve information
- Highly flexible for complex reasoning tasks
- Perfect for research assistants and multi-step queries

Both approaches are demonstrated in [`rag-example.js`](file:///Users/zhangcankun/Documents/study/agent/LangChainJsNew/rag-example.js) and [`doubao-rag-example.js`](file:///Users/zhangcankun/Documents/study/agent/LangChainJsNew/doubao-rag-example.js).

### 🔄 Available Embedding Options

| Provider | Model | Best For | Cost |
|----------|-------|----------|------|
| **Doubao** | `doubao-embedding-vision-251215` | Chinese content, vision tasks | Check ByteDance pricing |
| **ZhipuAI** | `embedding-3` | Chinese content, free tier | Free with limits |
| **OpenAI** | `text-embedding-3-large` | International content | Paid per token |

### 💡 Custom Embedding Integration

If your preferred embedding provider is not officially supported by LangChain, you can create a custom integration by extending the `Embeddings` base class (see [`doubao-embeddings.js`](file:///Users/zhangcankun/Documents/study/agent/LangChainJsNew/doubao-embeddings.js) for a complete example).

## 🔄 Available DeepSeek Models

- **`deepseek-chat`**: General purpose chat model, good for conversations
- **`deepseek-reasoner`**: Specialized for reasoning tasks and structured output

## 📚 Documentation

- [Official LangChain JS Documentation](https://docs.langchain.com/oss/javascript/langchain/quickstart)
- [DeepSeek Integration Guide](https://docs.langchain.com/oss/javascript/integrations/providers/deepseek)
- [RAG Tutorial](https://docs.langchain.com/oss/javascript/langchain/rag)
- [API Reference](https://docs.langchain.com/oss/javascript/reference/langchain-javascript)
- [Migration Guide](https://docs.langchain.com/oss/javascript/migrate/langchain-v1)

## 💡 Tips

- Always use ESM (`"type": "module"` in package.json)
- Set `DEEPSEEK_API_KEY` environment variable
- Use `MemorySaver` for conversation memory
- Leverage Zod schemas for input validation and structured output
- DeepSeek offers competitive pricing and good performance for Chinese and English tasks
- For production RAG, consider using persistent vector stores like Pinecone, Chroma, or FAISS

## 🤝 Need Help?

- Check the [LangChain Discord](https://discord.gg/langchain)
- File issues on [GitHub](https://github.com/langchain-ai/langchainjs)
- Visit the [official documentation](https://docs.langchain.com/)
- DeepSeek support: [DeepSeek Platform](https://platform.deepseek.com/)