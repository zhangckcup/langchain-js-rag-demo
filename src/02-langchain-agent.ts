/**
 * LangChain.js Agent 示例
 * 
 * 这是一个最基础的 Agent 示例，展示了如何使用 LangChain.js
 * 创建带有工具调用能力的 AI Agent
 * 
 * 特点：
 * - 模块化、可组合的架构
 * - 丰富的内置工具和集成
 * - 支持复杂的工作流编排
 * - 适合构建复杂的 LLM 应用
 */

import 'dotenv/config';
import { ChatOpenAI } from '@langchain/openai';
import { AgentExecutor, createOpenAI ToolsAgent } from 'langchain/agents';
import { pull } from 'langchain/hub';
import { z } from 'zod';

// ============================================
// 步骤 1: 初始化语言模型
// ============================================
// LangChain 使用统一的接口来访问不同的 LLM
// 这里使用 OpenAI 的 GPT-4o 模型
const model = new ChatOpenAI({
  modelName: 'gpt-4o',
  temperature: 0.7,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

console.log('✅ LLM 初始化完成');

// ============================================
// 步骤 2: 定义工具
// ============================================
// LangChain 提供了 DynamicStructuredTool 来更方便地定义工具
// 我们定义两个简单工具：获取天气和计算器
const tools = [
  {
    // 获取天气的工具
    name: 'get_weather',
    description: '获取指定城市的天气信息。当用户询问某个城市的天气时使用。',
    schema: z.object({
      location: z.string().describe('城市名称，例如：北京、上海、广州'),
    }),
    // 工具的实际执行函数
    func: async ({ location }: { location: string }) => {
      console.log(`[工具调用] 获取 ${location} 的天气...`);
      
      // 模拟 API 调用延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return `${location} 今天天气晴朗，温度 25°C，湿度 60%，适合外出`;
    },
  },
  {
    // 计算器工具
    name: 'calculator',
    description: '执行数学计算。当用户需要进行数学运算时使用。',
    schema: z.object({
      expression: z.string().describe('数学表达式，例如：2 + 2、10 * 5、100 / 4'),
    }),
    func: async ({ expression }: { expression: string }) => {
      console.log(`[工具调用] 计算表达式：${expression}`);
      
      try {
        // 使用 Function 构造函数安全执行数学表达式
        const result = new Function(`return ${expression}`)();
        return `${expression} = ${result}`;
      } catch (error) {
        return `计算错误：${error}`;
      }
    },
  },
  {
    // 当前时间工具
    name: 'get_current_time',
    description: '获取当前时间。',
    schema: z.object({}),
    func: async () => {
      return new Date().toLocaleString('zh-CN', { 
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    },
  },
];

console.log(`✅ 定义了 ${tools.length} 个工具`);

// ============================================
// 步骤 3: 创建 Agent
// ============================================
/**
 * LangChain 的 Agent 工作流程：
 * 1. 用户输入 -> Agent
 * 2. Agent 分析输入，决定是否使用工具
 * 3. 如果需要工具，Agent 生成工具调用
 * 4. 工具执行，返回结果
 * 5. Agent 根据结果生成回复
 * 6. 重复步骤 2-5 直到任务完成
 */

// 从 LangChain Hub 拉取预定义的提示模板
// 这是最简单的创建 Agent 的方式
async function createAgent() {
  console.log('🔧 创建 Agent...');
  
  // pull() 从 LangChain Hub 获取提示模板
  // 这个提示模板定义了 Agent 的行为和工具使用规则
  const prompt = await pull(
    'hwchase17/openai-tools-agent'
  );
  
  // createOpenAI ToolsAgent 是 LangChain 提供的 Agent 工厂函数
  // 它会创建一个专门用于 OpenAI 工具调用的 Agent
  const agent = await createOpenAI ToolsAgent({
    llm: model,
    tools,
    prompt,
  });
  
  // AgentExecutor 负责执行 Agent 的逻辑
  // 它会处理工具调用循环，直到 Agent 决定完成
  const agentExecutor = new AgentExecutor({
    agent,
    tools,
    verbose: true,  // 开启详细输出，可以看到 Agent 的思考过程
  });
  
  console.log('✅ Agent 创建完成\n');
  
  return agentExecutor;
}

// ============================================
// 步骤 4: 运行示例
// ============================================
async function runAgent(agentExecutor: AgentExecutor, userMessage: string) {
  console.log('='.repeat(50));
  console.log('📝 用户输入:', userMessage);
  console.log('='.repeat(50) + '\n');
  
  try {
    // invoke() 是执行 Agent 的主要方法
    // 它接受一个包含 messages 的对象
    const result = await agentExecutor.invoke({
      input: userMessage,
    });
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ Agent 回复:', result.output);
    console.log('='.repeat(50) + '\n');
    
    return result.output;
  } catch (error) {
    console.error('❌ 执行出错:', error);
    throw error;
  }
}

async function main() {
  try {
    console.log('='.repeat(50));
    console.log('LangChain.js Agent 基础示例');
    console.log('='.repeat(50) + '\n');
    
    // 创建 Agent
    const agentExecutor = await createAgent();
    
    // 示例 1: 询问天气
    console.log('\n【示例 1】询问天气\n');
    await runAgent(agentExecutor, '北京今天的天气怎么样？需要带伞吗？');
    
    // 示例 2: 数学计算
    console.log('\n【示例 2】数学计算\n');
    await runAgent(agentExecutor, '帮我计算一下 (128 + 72) * 3 等于多少？');
    
    // 示例 3: 综合问题
    console.log('\n【示例 3】综合问题\n');
    await runAgent(
      agentExecutor, 
      '现在几点了？请用计算器帮我算一下今天已经过了多少分钟（假设现在是24:00）'
    );
    
    // 示例 4: 普通对话
    console.log('\n【示例 4】普通对话\n');
    await runAgent(agentExecutor, '你好，请介绍一下你自己。');
    
  } catch (error) {
    console.error('❌ 程序执行失败:', error);
  }
}

// 运行主函数
main();
