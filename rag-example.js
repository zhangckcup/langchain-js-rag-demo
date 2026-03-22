// LangChain JavaScript RAG Example with DeepSeek
// This demonstrates both 2-Step RAG and Agentic RAG approaches

import 'dotenv/config';
import { ChatDeepSeek } from "@langchain/deepseek";
import { createAgent, tool } from "@langchain/langchain/agents";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { OpenAIEmbeddings } from "@langchain/openai"; // Note: You can also use other embedding models
import * as z from "zod";

// For demonstration purposes, we'll create a simple in-memory knowledge base
// In production, you would load real documents and use a persistent vector store

// Sample documents for our knowledge base
const sampleDocuments = [
  {
    pageContent: "DeepSeek is a large language model company that provides powerful AI models for various applications. Their models support both Chinese and English languages.",
    metadata: { source: "company_info.txt" }
  },
  {
    pageContent: "LangChain is a framework for developing applications powered by language models. It provides tools for building agents, chains, and retrieval-augmented generation systems.",
    metadata: { source: "langchain_docs.txt" }
  },
  {
    pageContent: "RAG (Retrieval-Augmented Generation) combines information retrieval with text generation to produce more accurate and contextually relevant responses.",
    metadata: { source: "ai_concepts.txt" }
  }
];

// Initialize embeddings (you can replace with DeepSeek embeddings if available)
// For now, using OpenAI embeddings as an example
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY, // You'll need an OpenAI API key for embeddings
});

// Alternative: If you want to use a simpler approach without external embeddings,
// you can create a mock retriever function
async function mockRetriever(query) {
  // Simple keyword-based retrieval for demonstration
  const queryLower = query.toLowerCase();
  return sampleDocuments.filter(doc => 
    doc.pageContent.toLowerCase().includes(queryLower)
  );
}

// 2-Step RAG Implementation
async function twoStepRAG(query) {
  console.log("=== 2-Step RAG ===");
  
  // Step 1: Retrieve relevant documents
  const retrievedDocs = await mockRetriever(query);
  const context = retrievedDocs.map(doc => doc.pageContent).join("\n\n");
  
  // Step 2: Generate answer with context
  const model = new ChatDeepSeek({
    model: "deepseek-chat",
    temperature: 0.3
  });
  
  const response = await model.invoke([
    { role: "system", content: "You are a helpful assistant that answers questions based on the provided context." },
    { role: "user", content: `Context: ${context}\n\nQuestion: ${query}` }
  ]);
  
  return response.content;
}

// Agentic RAG Implementation
async function agenticRAG() {
  console.log("=== Agentic RAG ===");
  
  // Create a retriever tool
  const retrieveTool = tool(
    async ({ query }) => {
      const retrievedDocs = await mockRetriever(query);
      if (retrievedDocs.length === 0) {
        return "No relevant information found.";
      }
      return retrievedDocs.map(doc => 
        `Source: ${doc.metadata.source}\nContent: ${doc.pageContent}`
      ).join("\n\n");
    },
    {
      name: "retrieve_information",
      description: "Retrieve relevant information from the knowledge base based on a query",
      schema: z.object({
        query: z.string().describe("The question or topic to search for")
      })
    }
  );
  
  // Create agent with DeepSeek model
  const agent = createAgent({
    model: new ChatDeepSeek({
      model: "deepseek-chat",
      temperature: 0.5
    }),
    tools: [retrieveTool],
    systemPrompt: `You are an expert assistant with access to a knowledge base.
When answering questions:
1. If you need specific information, use the retrieve_information tool
2. Always cite your sources when using retrieved information
3. If no relevant information is found, say so clearly`
  });
  
  return agent;
}

// Demo function
async function runRAGDemo() {
  try {
    // 2-Step RAG example
    const twoStepResult = await twoStepRAG("What is DeepSeek?");
    console.log("2-Step RAG Result:", twoStepResult);
    console.log("\n" + "=".repeat(50) + "\n");
    
    // Agentic RAG example
    const agent = await agenticRAG();
    const agenticResult = await agent.invoke({
      messages: [{ role: "user", content: "Tell me about LangChain and RAG" }]
    });
    
    console.log("Agentic RAG Result:", agenticResult.messages[agenticResult.messages.length - 1].content);
    
  } catch (error) {
    console.error("Error in RAG demo:", error);
    console.error("\nNote: For full RAG functionality, you may need:");
    console.error("1. An embeddings API key (OpenAI, etc.)");
    console.error("2. Real document data to index");
    console.error("3. A proper vector store for production use");
  }
}

// Run demo if this file is executed directly
if (process.argv[1] === import.meta.url.replace('file://', '')) {
  await runRAGDemo();
}

export { twoStepRAG, agenticRAG, runRAGDemo };