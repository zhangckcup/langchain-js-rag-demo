/**
 * Mastra Agent 示例
 * 
 * 这是一个最基础的 Agent 示例，展示了如何使用 Mastra
 * 创建带有工具调用能力的 AI Agent
 * 
 * 特点：
 * - 纯 TypeScript 设计，类型安全
 * - 优秀的工作流编排能力
 * - 内置 RAG 和记忆支持
 * - 与 Vercel 生态集成良好
 * - 适合 TypeScript 优先的团队
 */

import 'dotenv/config';
import { Agent } from '@mastra/core';
import { createTool } from '@mastra/core';
import { z } from 'zod';

// ============================================
// 步骤 1: 定义工具
// ============================================
// Mastra 使用 createTool() 函数创建工具
// 类似于其他框架，但 API 设计更加 TypeScript 原生

// 获取天气的工具
const getWeatherTool = createTool({
  // 工具的唯一标识符
  name: 'get_weather',
  
  // 工具描述，帮助 LLM 理解何时使用
  description: '获取指定城市的天气信息。当用户询问某个城市的天气、温度、是否下雨等时使用。',
  
  // 使用 Zod 定义输入参数的类型
  inputSchema: z.object({
    location: z.string().describe('城市名称，例如：北京、上海、广州、深圳'),
  }),
  
  // 工具的执行逻辑
  execute: async ({ location }) => {
    console.log(`[工具调用] 获取 ${location} 的天气...`);
    
    // 模拟 API 调用延迟
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 返回天气信息
    return {
      location,
      weather: '晴朗',
      temperature: '25°C',
      humidity: '60%',
      wind: '东南风 3级',
      airQuality: '良',
      suggestion: '天气宜人，适合外出！',
    };
  },
});

// 计算器工具
const calculatorTool = createTool({
  name: 'calculator',
  
  description: '执行数学计算。当用户需要进行加、减、乘、除、指数等数学运算时使用。',
  
  inputSchema: z.object({
    expression: z.string().describe('数学表达式，例如：2 + 2、10 * 5、100 / 4'),
  }),
  
  execute: async ({ expression }) => {
    console.log(`[工具调用] 计算表达式：${expression}`);
    
    try {
      const result = new Function(`return ${expression}`)();
      return {
        expression,
        result,
        formatted: `${expression} = ${result}`,
      };
    } catch (error) {
      return {
        error: true,
        message: `计算错误：无效的表达式 "${expression}"`,
      };
    }
  },
});

// 获取当前时间的工具
const getTimeTool = createTool({
  name: 'get_time',
  
  description: '获取当前时间。当用户询问现在几点、今天日期等问题时使用。',
  
  inputSchema: z.object({}),
  
  execute: async () => {
    const now = new Date();
    return {
      timestamp: now.getTime(),
      date: now.toLocaleDateString('zh-CN', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      }),
      time: now.toLocaleTimeString('zh-CN', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    };
  },
});

// 搜索工具（模拟）
const searchTool = createTool({
  name: 'search',
  
  description: '搜索互联网获取信息。当用户询问需要实时信息、最新新闻、统计数据等问题时使用。',
  
  inputSchema: z.object({
    query: z.string().describe('搜索关键词'),
  }),
  
  execute: async ({ query }) => {
    console.log(`[工具调用] 搜索：${query}`);
    
    // 模拟搜索
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      query,
      results: [
        `关于 "${query}" 的搜索结果 1`,
        `关于 "${query}" 的搜索结果 2`,
        `关于 "${query}" 的搜索结果 3`,
      ],
      totalResults: 3,
    };
  },
});

console.log('✅ 定义了 4 个工具');

// ============================================
// 步骤 2: 创建 Agent
// ============================================
/**
 * Mastra Agent 的核心概念：
 * 
 * 1. Agent - 代表一个 AI 助手，可以有工具、能力
 * 2. Model - 支持多种 LLM 模型
 * 3. Instructions - 定义 Agent 的行为和角色
 * 4. Tools - Agent 可以使用的工具列表
 */

async function createAgent() {
  console.log('🔧 创建 Agent...');
  
  // 创建 Agent 实例
  const agent = new Agent({
    // Agent 名称
    name: '智能助手小智',
    
    // 使用的模型 (这里使用 OpenAI 的 GPT-4o)
    model: {
      provider: 'openai',
      name: 'gpt-4o',
      apiKey: process.env.OPENAI_API_KEY,
    },
    
    // Agent 的系统提示词，定义其行为
    instructions: `
      你是一个专业、友好的智能助手，名字叫小智。
      
      ## 你的能力
      你有以下工具可以帮助你完成任务：
      - get_weather: 获取城市天气信息
      - calculator: 执行数学计算
      - get_time: 获取当前时间
      - search: 搜索互联网获取信息
      
      ## 回答风格
      - 简洁、专业、有帮助
      - 根据问题选择合适的工具
      - 如果不需要工具，直接回答
      - 提供实际可行的建议
      
      ## 注意事项
      - 使用工具时，提供完整的信息
      - 计算时确保表达式正确
      - 搜索时使用准确的关键词
    `,
    
    // 绑定工具到 Agent
    tools: [getWeatherTool, calculatorTool, getTimeTool, searchTool],
  });
  
  console.log('✅ Agent 创建完成\n');
  
  return agent;
}

// ============================================
// 步骤 3: 运行 Agent
// ============================================
/**
 * Mastra 提供了多种运行 Agent 的方式：
 * 
 * 1. generate() - 生成文本（非流式）
 * 2. stream() - 流式生成文本
 * 3. pipe() - 支持更复杂的工作流
 */

// 非流式版本
async function runAgent(agent: Agent, userMessage: string) {
  console.log('='.repeat(50));
  console.log('📝 用户输入:', userMessage);
  console.log('='.repeat(50) + '\n');
  
  try {
    // generate() 方法用于生成完整的响应
    const response = await agent.generate(userMessage);
    
    console.log('\n📊 响应分析:');
    console.log('  - 文本长度:', response.text.length);
    console.log('  - Finish Reason:', response.finishReason);
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ Agent 回复:', response.text);
    console.log('='.repeat(50) + '\n');
    
    return response.text;
  } catch (error) {
    console.error('❌ 执行出错:', error);
    throw error;
  }
}

// 流式版本
async function runAgentStreaming(agent: Agent, userMessage: string) {
  console.log('='.repeat(50));
  console.log('📝 用户输入 (流式):', userMessage);
  console.log('='.repeat(50) + '\n');
  
  console.log('💬 Agent 回复 (流式输出):\n');
  
  try {
    // stream() 方法用于流式生成
    const response = await agent.stream(userMessage);
    
    // 流式输出
    for await (const chunk of response.textStream) {
      process.stdout.write(chunk);
    }
    
    console.log('\n\n' + '='.repeat(50));
    console.log('✅ 流式输出完成');
    console.log('='.repeat(50) + '\n');
    
  } catch (error) {
    console.error('❌ 流式执行出错:', error);
    throw error;
  }
}

// ============================================
// 步骤 4: 运行示例
// ============================================
async function main() {
  try {
    console.log('='.repeat(50));
    console.log('Mastra Agent 基础示例');
    console.log('='.repeat(50) + '\n');
    
    // 创建 Agent
    const agent = await createAgent();
    
    // 示例 1: 询问天气
    console.log('\n【示例 1】询问天气\n');
    await runAgent(agent, '北京今天的天气怎么样？');
    
    // 示例 2: 数学计算
    console.log('\n【示例 2】数学计算\n');
    await runAgent(agent, '帮我计算 156 * 23 + 7890 等于多少？');
    
    // 示例 3: 获取时间
    console.log('\n【示例 3】获取时间\n');
    await runAgent(agent, '现在是什么时间？今天星期几？');
    
    // 示例 4: 搜索信息
    console.log('\n【示例 4】搜索信息\n');
    await runAgent(agent, '搜索一下 2024 年最新的 AI 技术发展趋势');
    
    // 示例 5: 综合问题
    console.log('\n【示例 5】综合问题 (流式)\n');
    await runAgentStreaming(
      agent,
      '我明天要去深圳出差，能告诉我深圳明天的天气吗？另外帮我计算一下从北京到深圳的高铁票价（假设二等座是 900 元），我买 2 张需要多少钱？'
    );
    
  } catch (error) {
    console.error('❌ 程序执行失败:', error);
  }
}

// 运行主函数
main();
