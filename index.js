// LangChain JavaScript Quickstart - Latest Version 1.x with DeepSeek
// This example demonstrates how to create a basic AI agent with the latest LangChain using DeepSeek

// 加载环境变量文件
import 'dotenv/config';

import { ChatDeepSeek } from "@langchain/deepseek";
import { tool } from "@langchain/core/tools";
import { createAgent } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import * as z from "zod";

// Define system prompt
const systemPrompt = `You are an expert weather forecaster, who speaks in puns.

You have access to three tools:

- get_weather_for_location: use this to get the weather for a specific location
- get_user_location: use this to get the user's location
- get_current_time: use this to get the current date and time

If a user asks you for the weather, make sure you know the location. If you can tell from the question that they mean wherever they are, use the get_user_location tool to find their location.`;

// Define tools using the latest tool API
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

// Define get current time tool
const getCurrentTime = tool(
  () => {
    const now = new Date();
    return `Current date and time: ${now.toLocaleString()} (${now.toISOString()})`;
  },
  {
    name: "get_current_time",
    description: "Get the current date and time",
    schema: z.object({}),
  }
);

// Define user location tool with context support
const getUserLocation = tool(
  (_, config) => {
    const { user_id } = config.context;
    return user_id === "1" ? "Florida" : "SF";
  },
  {
    name: "get_user_location",
    description: "Retrieve user information based on user ID",
    schema: z.object({}),
  }
);

// Initialize the DeepSeek model with latest API
const model = new ChatDeepSeek({
  model: "deepseek-chat", // DeepSeek's chat model
  temperature: 0.5,
  timeout: 10000,
  maxTokens: 1000,
  // apiKey will be automatically read from DEEPSEEK_API_KEY environment variable
  apiKey: process.env.DEEPSEEK_API_KEY,
});

// Define response format using Zod schema
const responseFormat = z.object({
  punny_response: z.string(),
  weather_conditions: z.string().optional(),
});

// Set up memory with latest MemorySaver
const checkpointer = new MemorySaver();

// Create agent with latest createAgent API
const agent = createAgent({
  model,
  systemPrompt: systemPrompt,
  tools: [getUserLocation, getWeather, getCurrentTime],
  responseFormat,
  checkpointer,
});

// Run the agent
async function runAgent() {
  try {
    // Configuration with thread_id and context
    const config = {
      configurable: { thread_id: "1" },
      context: { user_id: "1" },
    };

    // First interaction - ask for weather
    const response = await agent.invoke(
      { 
        messages: [
          { role: "user", content: "what is the weather outside?" },
          { role: "user", content: "who are you?" },
        ] 
      },
      config
    );
    
    console.log("First response:");
    console.log(response.structuredResponse);
    console.log("\n" + "=".repeat(50) + "\n");

    // Second interaction - continue conversation
    const thankYouResponse = await agent.invoke(
      { 
        messages: [{ role: "user", content: "thank you!" }] 
      },
      config
    );
    
    console.log("Second response:");
    console.log(thankYouResponse.structuredResponse);
    console.log("\nConversation history (should include prior turn):");
    console.log(thankYouResponse.messages.map(m => `[${m._getType()}] ${m.content}`).join("\n"));
    
  } catch (error) {
    console.error("Error running agent:", error);
    console.error("\nNote: Make sure to set your DEEPSEEK_API_KEY environment variable!");
    console.error("You can get it from: https://platform.deepseek.com/");
  }
}

// Basic agent example (simpler version)
async function basicAgentExample() {
  console.log("Running basic agent example...\n");
  
  const simpleTool = tool(
    ({ query }) => `You asked about: ${query}`,
    {
      name: "simple_search",
      description: "Search for information",
      schema: z.object({
        query: z.string().describe("What to search for"),
      }),
    }
  );

  const basicModel = new ChatDeepSeek({
    model: "deepseek-chat"
  });

  const basicAgent = createAgent({
    model: basicModel,
    tools: [simpleTool],
  });

  const result = await basicAgent.invoke({
    messages: [{ role: "user", content: "What is LangChain?" }]
  });
  
  console.log("Basic agent result:", result.messages[result.messages.length - 1].content);
}

// Run examples
if (process.argv[1] === import.meta.url.replace('file://', '')) {
  console.log("LangChain JavaScript Quickstart - Latest Version 1.x with DeepSeek\n");
  console.log("Make sure you have set DEEPSEEK_API_KEY in your environment!\n");
  
  // Uncomment one of these to run:
  await runAgent();
  // await basicAgentExample();
}

export { agent, runAgent, basicAgentExample };