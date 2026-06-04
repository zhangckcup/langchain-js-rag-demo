/**
 * Vercel AI SDK 示例
 * 
 * 这是一个最基础的 Agent 示例，展示了如何使用 Vercel AI SDK
 * 创建带有工具调用能力的 AI Agent
 * 
 * 特点：
 * - 统一的多模型接口，一套代码支持 20+ 模型
 * - 优秀的流式响应支持
 * - 简洁直观的 API 设计
 * - 与 Next.js 深度集成
 * - 适合 Web 应用开发
 */

import 'dotenv/config';
import { openai } from '@ai-sdk/openai';
import { generateText, tool, streamText } from 'ai';
import { z } from 'zod';

// ============================================
// 步骤 1: 初始化模型
// ============================================
// Vercel AI SDK 的核心是 createAI 函数
// 这里使用 OpenAI 的 GPT-4o 模型
// SDK 会自动处理与不同模型提供商的交互细节
const model = openai('gpt-4o');

console.log('✅ 模型初始化完成');

// ============================================
// 步骤 2: 定义工具
// ============================================
// Vercel AI SDK 的 tool() 函数提供了一种简洁的方式定义工具
// 与 Zod schema 集成，提供完整的类型安全

// 定义获取天气的工具
const getWeatherTool = tool({
  // 工具描述，供 LLM 理解何时使用
  description: '获取指定城市的天气信息。当用户询问某个城市的天气、温度、是否下雨等时使用。',
  
  // 使用 Zod 定义参数 schema
  parameters: z.object({
    location: z.string().describe('城市名称，例如：北京、上海、广州、深圳'),
  }),
  
  // 工具的实际执行函数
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
      suggestion: '天气很好，适合户外活动！',
    };
  },
});

// 定义计算器工具
const calculatorTool = tool({
  description: '执行数学计算。当用户需要进行加、减、乘、除等数学运算时使用。',
  
  parameters: z.object({
    expression: z.string().describe('数学表达式，例如：2 + 2、10 * 5、100 / 4、2^10'),
  }),
  
  execute: async ({ expression }) => {
    console.log(`[工具调用] 计算表达式：${expression}`);
    
    try {
      // 处理更复杂的数学表达式（如指数运算）
      const processedExpression = expression
        .replace(/\^/g, '**')  // 将 ^ 转换为 ** (指数运算符)
        .replace(/√(\d+)/g, 'Math.sqrt($1)');  // 处理平方根
      
      const result = new Function(`return ${processedExpression}`)();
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

// 定义获取当前时间的工具
const getTimeTool = tool({
  description: '获取当前时间。使用这个工具回答用户关于当前时间的问题。',
  
  parameters: z.object({}),
  
  execute: async () => {
    const now = new Date();
    return {
      timestamp: now.getTime(),
      formatted: now.toLocaleString('zh-CN', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    };
  },
});

console.log('✅ 定义了 3 个工具');

// ============================================
// 步骤 3: 创建 Agent 执行函数
// ============================================
/**
 * Vercel AI SDK 的核心 API：
 * 
 * 1. generateText() - 生成文本（非流式）
 *    - 适合需要完整结果后再处理的场景
 *    - 返回完整的文本和工具调用信息
 * 
 * 2. streamText() - 流式生成文本
 *    - 适合需要实时展示的 Web 应用
 *    - 支持 SSE (Server-Sent Events)
 * 
 * 这里我们同时展示两种用法
 */

// 非流式版本
async function runAgentNonStreaming(userMessage: string) {
  console.log('='.repeat(50));
  console.log('📝 用户输入:', userMessage);
  console.log('='.repeat(50) + '\n');
  
  // generateText() 是 Vercel AI SDK 的核心函数
  const result = await generateText({
    model,  // 使用的模型
    system: `你是一个智能助手，名字叫小智。
    
    你有以下工具可以使用：
    - get_weather: 获取城市天气信息
    - calculator: 执行数学计算
    - get_time: 获取当前时间
    
    请根据用户的问题，适时使用工具来提供准确的回答。
    你的回答应该简洁、专业、有帮助。`,
    
    prompt: userMessage,
    
    // 传入工具列表
    tools: [getWeatherTool, calculatorTool, getTimeTool],
    
    // 最大工具调用步数，防止无限循环
    maxSteps: 5,
    
    // 是否在控制台显示详细信息
    // verbose: true,
  });
  
  // 返回结果包含多个有用的信息
  console.log('\n📊 结果分析:');
  console.log('  - 文本长度:', result.text.length);
  console.log('  - 工具调用次数:', result.toolCalls?.length || 0);
  console.log('  - Finish Reason:', result.finishReason);
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ Agent 回复:', result.text);
  console.log('='.repeat(50) + '\n');
  
  // 如果有工具调用，展示详细信息
  if (result.toolCalls && result.toolCalls.length > 0) {
    console.log('🔧 工具调用记录:');
    for (const call of result.toolCalls) {
      console.log(`  - ${call.toolName}:`, JSON.stringify(call.args));
    }
    console.log();
  }
  
  return result.text;
}

// 流式版本
async function runAgentStreaming(userMessage: string) {
  console.log('='.repeat(50));
  console.log('📝 用户输入 (流式):', userMessage);
  console.log('='.repeat(50) + '\n');
  
  console.log('💬 Agent 回复 (流式输出):\n');
  
  // streamText() 返回一个可读的流
  const result = streamText({
    model,
    system: `你是一个简洁的助手，请用简洁的语言回答。`,
    prompt: userMessage,
    tools: [getWeatherTool, calculatorTool, getTimeTool],
    maxSteps: 5,
  });
  
  // 用于收集完整文本
  let fullText = '';
  
  // 处理工具调用
  result.subscribe({
    onToolCall({ toolCall }) {
      console.log(`  [工具调用] ${toolCall.toolName}`);
    },
    
    onChunk({ chunk }) {
      // 流式输出每个文本块
      if (chunk.text) {
        process.stdout.write(chunk.text);
        fullText += chunk.text;
      }
    },
    
    onFinish({ text }) {
      console.log('\n\n' + '='.repeat(50));
      console.log('✅ 流式输出完成');
      console.log('='.repeat(50) + '\n');
    },
    
    onError(error) {
      console.error('❌ 流式输出错误:', error);
    },
  });
  
  // 等待流完成
  await result.consumeStream();
  
  return fullText;
}

// ============================================
// 步骤 4: 运行示例
// ============================================
async function main() {
  try {
    console.log('='.repeat(50));
    console.log('Vercel AI SDK 基础示例');
    console.log('='.repeat(50) + '\n');
    
    // 示例 1: 询问天气 (非流式)
    console.log('\n【示例 1】询问天气 (非流式)\n');
    await runAgentNonStreaming('北京今天的天气怎么样？适合出门吗？');
    
    // 示例 2: 数学计算 (非流式)
    console.log('\n【示例 2】数学计算 (非流式)\n');
    await runAgentNonStreaming('帮我计算 2^10 + √144 等于多少？');
    
    // 示例 3: 询问时间 (流式)
    console.log('\n【示例 3】询问时间 (流式)\n');
    await runAgentStreaming('现在几点了？');
    
    // 示例 4: 综合问题 (非流式)
    console.log('\n【示例 4】综合问题 (非流式)\n');
    await runAgentNonStreaming(
      '我计划明天去上海出差，能告诉我上海明天的天气，并帮我计算一下从北京到上海的距离（假设是1200公里），如果坐高铁需要多少小时？'
    );
    
  } catch (error) {
    console.error('❌ 程序执行失败:', error);
  }
}

// 运行主函数
main();
