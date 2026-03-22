// LangChain JavaScript RAG Example with Doubao Embeddings
// Demonstrates integration of doubao-embedding-vision-251215 with DeepSeek

import 'dotenv/config';
import { ChatDeepSeek } from "@langchain/deepseek";
import { createAgent, tool } from "langchain";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { DoubaoEmbeddings } from "./doubao-embeddings.js";
import * as z from "zod";

// Sample documents for demonstration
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

// Initialize Doubao embeddings
const embeddings = new DoubaoEmbeddings({
  apiKey: process.env.DOUBAO_API_KEY,
  model: "doubao-embedding-vision-251215"
});

// Create vector store with Doubao embeddings
const vectorStore = new MemoryVectorStore(embeddings);

// Add sample documents to vector store
async function initializeVectorStore() {
  try {
    await vectorStore.addDocuments(sampleDocuments);
    console.log("✅ Vector store initialized with Doubao embeddings");
  } catch (error) {
    console.error("❌ Failed to initialize vector store:", error.message);
    console.error("💡 Make sure you have set DOUBAO_API_KEY in your .env file");
    throw error;
  }
}

// Agentic RAG with Doubao embeddings
async function createDoubaoRAGAgent() {
  const retrieveTool = tool(
    async ({ query }) => {
      try {
        const retrievedDocs = await vectorStore.similaritySearch(query, 2);
        if (retrievedDocs.length === 0) {
          return "No relevant information found in the knowledge base.";
        }
        return retrievedDocs.map(doc => 
          `Source: ${doc.metadata.source}\nContent: ${doc.pageContent}`
        ).join("\n\n");
      } catch (error) {
        console.error("Retrieval error:", error);
        return "Error retrieving information from knowledge base.";
      }
    },
    {
      name: "retrieve_with_doubao",
      description: "Retrieve relevant information using Doubao embeddings",
      schema: z.object({
        query: z.string().describe("The question or topic to search for")
      })
    }
  );

  const agent = createAgent({
    model: new ChatDeepSeek({
      model: "deepseek-chat",
      temperature: 0.5
    }),
    tools: [retrieveTool],
    systemPrompt: `You are an expert assistant with access to a knowledge base powered by Doubao embeddings.
When answering questions:
1. Use the retrieve_with_doubao tool when you need specific information
2. Always cite your sources when using retrieved information
3. If no relevant information is found, say so clearly`
  });

  return agent;
}

// Demo function
async function runDoubaoRAGDemo() {
  try {
    // Initialize vector store
    await initializeVectorStore();
    
    // Create agent
    const agent = await createDoubaoRAGAgent();
    
    // Test query
    const result = await agent.invoke({
      messages: [{ role: "user", content: "What is DeepSeek?" }]
    });
    
    console.log("🤖 Agent Response:");
    console.log(result.messages[result.messages.length - 1].content);
    
  } catch (error) {
    console.error("Demo failed:", error.message);
    console.error("\n🔧 Setup Instructions:");
    console.error("1. Get your Doubao API key from ByteDance platform");
    console.error("2. Add it to your .env file: DOUBAO_API_KEY=your_key_here");
    console.error("3. Make sure the doubao-embedding-vision-251215 model is available in your account");
  }
}

// Run demo if executed directly
if (typeof process !== 'undefined' && process.argv[1] === import.meta.url.replace('file://', '')) {
  await runDoubaoRAGDemo();
}

export { runDoubaoRAGDemo, createDoubaoRAGAgent, initializeVectorStore };