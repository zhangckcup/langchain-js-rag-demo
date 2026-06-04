/**
 * OpenAI Agents SDK 示例
 * 
 * 这是一个最基础的 Agent 示例，展示了如何使用 OpenAI Agents SDK
 * 创建带有工具调用能力的 AI Agent
 * 
 * 特点：
 * - API 简洁直观
 * - 原生支持工具调用
 * - 内置多 Agent 协作（Handoffs）
 * - 适合快速开发生产级 Agent
 */

import 'dotenv/config';
import OpenAI from 'openai';
import { z } from 'zod';

// ============================================
// 步骤 1: 初始化 OpenAI 客户端
// ============================================
// 这里使用 OpenAI 官方的 SDK，需要配置 API Key
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ============================================
// 步骤 2: 定义工具函数
// ============================================
// 工具是 Agent 与外部世界交互的方式
// 这里定义了一个获取天气的简单工具
const getWeather = async (location: string) => {
  // 实际应用中，这里会调用天气 API
  console.log(`[工具调用] 获取 ${location} 的天气...`);
  
  // 模拟 API 调用延迟
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return `${location} 今天天气晴朗，温度 25°C，湿度 60%`;
};

// ============================================
// 步骤 3: 定义工具列表
// ============================================
// 每个工具需要包含：
// - name: 工具名称，LLM 会根据这个名称决定是否调用
// - description: 工具描述，帮助 LLM 理解何时使用
// - parameters: Zod schema，定义工具接受的参数
const tools = [
  {
    // 获取天气的工具
    type: 'function' as const,
    function: {
      name: 'get_weather',
      description: '获取指定城市的天气信息',
      parameters: z.object({
        location: z.string().describe('城市名称，例如：北京、上海'),
      }),
    },
  },
  {
    // 简单的计算器工具
    type: 'function' as const,
    function: {
      name: 'calculate',
      description: '执行简单的数学计算',
      parameters: z.object({
        expression: z.string().describe('数学表达式，例如：2 + 2 或 10 * 5'),
      }),
    },
  },
];

// 工具执行映射表
// LLM 调用工具时，会根据工具名称在这里查找对应的执行函数
const toolExecutors = {
  get_weather: async (args: { location: string }) => {
    return getWeather(args.location);
  },
  calculate: async (args: { expression: string }) => {
    console.log(`[工具调用] 计算表达式：${args.expression}`);
    // 使用 Function 构造函数安全地执行数学表达式
    const result = new Function(`return ${args.expression}`)();
    return `计算结果：${args.expression} = ${result}`;
  },
};

// ============================================
// 步骤 4: 创建 Agent 运行函数
// ============================================
/**
 * 运行 Agent 的核心函数
 * 这个函数模拟了 Agent 的基本工作流程：
 * 1. 发送消息给 LLM
 * 2. 检查 LLM 是否需要调用工具
 * 3. 执行工具并返回结果
 * 4. 继续对话直到完成
 */
async function runAgent(userMessage: string) {
  console.log('🤖 Agent 启动...');
  console.log(`📝 用户输入: ${userMessage}\n`);
  
  // 初始化消息历史
  // system message 定义了 Agent 的角色和行为
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    {
      role: 'system',
      content: `你是一个智能助手，可以帮助用户回答问题和执行任务。
      
      你有以下几个工具可以使用：
      - get_weather: 获取城市天气信息
      - calculate: 执行数学计算
      
      当用户询问天气时，使用 get_weather 工具。
      当用户需要计算时，使用 calculate 工具。
      
      请简洁、专业地回答用户的问题。`,
    },
    {
      role: 'user',
      content: userMessage,
    },
  ];
  
  // 最大迭代次数，防止无限循环
  const maxIterations = 10;
  
  for (let i = 0; i < maxIterations; i++) {
    console.log(`\n--- 第 ${i + 1} 轮对话 ---\n`);
    
    // 调用 OpenAI API
    const response = await client.chat.completions.create({
      model: 'gpt-4o',  // 使用 GPT-4o 模型
      messages,
      tools,
      tool_choice: 'auto',  // 让模型自动决定是否调用工具
      temperature: 0.7,
    });
    
    // 获取模型的回复
    const assistantMessage = response.choices[0].message;
    
    // 将助手回复添加到消息历史
    messages.push(assistantMessage);
    
    // 检查是否有工具调用
    if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      console.log('🔧 检测到工具调用请求');
      
      // 处理每个工具调用
      for (const toolCall of assistantMessage.tool_calls) {
        const toolName = toolCall.function.name;
        const toolArgs = JSON.parse(toolCall.function.arguments);
        
        console.log(`📦 工具: ${toolName}`);
        console.log(`📥 参数: ${JSON.stringify(toolArgs)}`);
        
        // 执行工具
        if (toolExecutors[toolName as keyof typeof toolExecutors]) {
          try {
            const result = await toolExecutors[toolName as keyof typeof toolExecutors](toolArgs);
            console.log(`📤 结果: ${result}\n`);
            
            // 将工具结果添加到消息历史
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: result,
            });
          } catch (error) {
            console.error(`❌ 工具执行失败:`, error);
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: `工具执行失败: ${error}`,
            });
          }
        } else {
          console.log(`❌ 未知工具: ${toolName}`);
        }
      }
    } else {
      // 没有工具调用，返回最终结果
      console.log('✅ Agent 任务完成');
      console.log(`\n💬 最终回复: ${assistantMessage.content}\n`);
      return assistantMessage.content;
    }
  }
  
  console.log('⚠️ 达到最大迭代次数，停止执行');
  return '抱歉，我无法完成这个任务。';
}

// ============================================
// 步骤 5: 运行示例
// ============================================
async function main() {
  try {
    console.log('='.repeat(50));
    console.log('OpenAI Agents SDK 基础示例');
    console.log('='.repeat(50));
    
    // 示例 1: 询问天气
    await runAgent('北京今天的天气怎么样？');
    
    console.log('\n' + '-'.repeat(50) + '\n');
    
    // 示例 2: 数学计算
    await runAgent('帮我计算 (25 + 15) * 2 等于多少？');
    
    console.log('\n' + '-'.repeat(50) + '\n');
    
    // 示例 3: 普通对话
    await runAgent('你好，请介绍一下你自己。');
    
  } catch (error) {
    console.error('❌ 执行出错:', error);
  }
}

// 运行主函数
main();
