// Doubao Embeddings Integration for LangChain
// Custom implementation for doubao-embedding-vision-251215 model

import { Embeddings } from "@langchain/core/embeddings";
import axios from "axios";

/**
 * Doubao Embeddings class for LangChain integration
 * Supports the doubao-embedding-vision-251215 model
 */
export class DoubaoEmbeddings extends Embeddings {
  constructor(fields = {}) {
    super(fields);
    this.apiKey = fields.apiKey || process.env.DOUBAO_API_KEY;
    this.model = fields.model || "doubao-embedding-vision-251215";
    this.baseURL = fields.baseURL || "https://ark.cn-beijing.volces.com/api/v3";
    
    if (!this.apiKey) {
      throw new Error("DOUBAO_API_KEY environment variable is required");
    }
  }

  /**
   * Embed multiple documents
   * @param {string[]} documents - Array of text documents to embed
   * @returns {Promise<number[][]>} - Array of embedding vectors
   */
  async embedDocuments(documents) {
    return Promise.all(
      documents.map(doc => this.embedQuery(doc))
    );
  }

  /**
   * Embed a single query/document
   * @param {string|Object} input - Text string or multimodal input object
   * @returns {Promise<number[]>} - Embedding vector
   */
  async embedQuery(input) {
    try {
      // Handle multimodal input format
      let formattedInput;
      if (typeof input === 'string') {
        // Single text input
        formattedInput = [{ type: "text", text: input }];
      } else if (Array.isArray(input)) {
        // Array of inputs - check if already in multimodal format
        if (input.length > 0 && typeof input[0] === 'object' && input[0].type) {
          // Already in multimodal format
          formattedInput = input;
        } else {
          // Array of strings
          formattedInput = input.map(text => ({ type: "text", text }));
        }
      } else if (typeof input === 'object' && input.type) {
        // Single multimodal object
        formattedInput = [input];
      } else {
        // Default to text
        formattedInput = [{ type: "text", text: String(input) }];
      }

      const response = await axios.post(
        `${this.baseURL}/embeddings/multimodal`,
        {
          model: this.model,
          input: formattedInput
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );
      
      // Return the first embedding (assuming single input)      
      return response.data.data.embedding;
    } catch (error) {
      console.error("Error in Doubao embeddings:", error.response?.data || error.message);
      throw new Error(`Failed to get embeddings from Doubao: ${error.message}`);
    }
  }
}

// Export for easy import
export default DoubaoEmbeddings;