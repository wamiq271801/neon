
import { optimizedServerManager } from '../utils/optimizedServerManager';

interface ChatRequest {
  message: string;
  sessionId?: string;
  streamResponse?: boolean;
  codeGeneration?: boolean;
  complexity?: 'simple' | 'moderate' | 'complex';
}

interface ChatResponse {
  response: string;
  sessionId: string;
  processingTime: number;
  codeGenerated?: boolean;
  files?: Array<{
    path: string;
    content: string;
    language: string;
  }>;
  projectStructure?: string;
  setupInstructions?: string;
}

interface StreamChunk {
  type: 'content' | 'thinking' | 'code' | 'complete';
  data: any;
  timestamp: number;
}

class StreamlinedApiService {
  private activeStreams = new Map<string, ReadableStreamDefaultReader>();

  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    console.log('🚀 Sending optimized chat request');
    
    try {
      const response = await optimizedServerManager.makeRequest('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: request.message,
          session_id: request.sessionId,
          thinking_mode: false, // Simplified for speed
          stream: false,
          code_generation: request.codeGeneration || false,
          complexity_level: request.complexity || 'moderate'
        })
      });

      const data = await response.json();
      
      return {
        response: data.response,
        sessionId: data.session_id,
        processingTime: data.processing_time,
        codeGenerated: data.code_generated || false,
        files: data.generated_files || [],
        projectStructure: data.project_structure,
        setupInstructions: data.setup_guide
      };
    } catch (error) {
      console.error('❌ Chat request failed:', error);
      throw new Error('Failed to send message. Please try again.');
    }
  }

  async streamMessage(
    request: ChatRequest, 
    onChunk: (chunk: StreamChunk) => void
  ): Promise<void> {
    console.log('🌊 Starting optimized stream');
    
    const streamId = `stream_${Date.now()}`;
    
    try {
      const response = await optimizedServerManager.makeRequest('/api/chat/stream', {
        method: 'POST',
        body: JSON.stringify({
          message: request.message,
          session_id: request.sessionId,
          thinking_mode: true,
          code_generation: request.codeGeneration || false,
          complexity_level: request.complexity || 'moderate'
        })
      });

      if (!response.body) {
        throw new Error('No response body for streaming');
      }

      const reader = response.body.getReader();
      this.activeStreams.set(streamId, reader);

      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                
                const chunk: StreamChunk = {
                  type: data.type || 'content',
                  data: data,
                  timestamp: Date.now()
                };
                
                onChunk(chunk);
              } catch (parseError) {
                console.warn('Failed to parse stream chunk:', line);
              }
            }
          }
        }
      } finally {
        this.activeStreams.delete(streamId);
        reader.releaseLock();
      }
    } catch (error) {
      console.error('❌ Stream failed:', error);
      this.activeStreams.delete(streamId);
      throw error;
    }
  }

  async generateCode(prompt: string, sessionId?: string): Promise<ChatResponse> {
    console.log('💻 Generating code with optimized pipeline');
    
    return this.sendMessage({
      message: prompt,
      sessionId,
      codeGeneration: true,
      complexity: this.analyzePromptComplexity(prompt)
    });
  }

  private analyzePromptComplexity(prompt: string): 'simple' | 'moderate' | 'complex' {
    const complexKeywords = ['enterprise', 'scalable', 'microservices', 'advanced', 'production'];
    const simpleKeywords = ['simple', 'basic', 'quick', 'small'];
    
    const lowerPrompt = prompt.toLowerCase();
    
    if (complexKeywords.some(keyword => lowerPrompt.includes(keyword))) {
      return 'complex';
    }
    
    if (simpleKeywords.some(keyword => lowerPrompt.includes(keyword))) {
      return 'simple';
    }
    
    // Consider length and technical terms
    if (prompt.length > 500 || /\b(api|database|authentication|deployment)\b/i.test(prompt)) {
      return 'moderate';
    }
    
    return 'simple';
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await optimizedServerManager.makeRequest('/api/health');
      const data = await response.json();
      return data.status === 'ok';
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  stopAllStreams(): void {
    this.activeStreams.forEach((reader, streamId) => {
      try {
        reader.cancel();
      } catch (error) {
        console.warn(`Failed to cancel stream ${streamId}:`, error);
      }
    });
    this.activeStreams.clear();
  }
}

export const streamlinedApi = new StreamlinedApiService();
export default streamlinedApi;
