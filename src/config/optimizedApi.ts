
import { optimizedServerManager } from '../utils/optimizedServerManager';
import { sessionMemory } from '../services/sessionMemory';

// Simplified initialization
optimizedServerManager.initialize().then(success => {
  console.log(success ? '✅ Server ready' : '⚠️ Server offline, will retry');
});

// Core chat API - simplified and fast
export const sendOptimizedChatMessage = async (
  message: string,
  sessionId?: string,
  options: {
    thinkingMode?: boolean;
    codeGeneration?: boolean;
    complexity?: 'simple' | 'moderate' | 'complex';
  } = {}
) => {
  try {
    console.log('💬 Sending message');
    
    const requestBody = {
      message,
      session_id: sessionId || `session_${Date.now()}`,
      thinking_mode: options.thinkingMode || false,
      code_generation: options.codeGeneration || false,
      complexity_level: options.complexity || 'moderate'
    };

    const response = await optimizedServerManager.makeRequest('/api/chat', {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();
    
    // Store in memory (background task)
    if (sessionId) {
      sessionMemory.addConversation(sessionId, message, data.response, {
        codeGenerated: data.code_generated || false,
        complexity: options.complexity || 'moderate'
      });
    }
    
    return data;
    
  } catch (error) {
    console.error('💥 Chat failed:', error);
    throw new Error('Failed to send message. Please try again.');
  }
};

// Streaming with simplified processing
export const streamOptimizedChatMessage = async (
  message: string,
  onChunk: (chunk: any) => void,
  sessionId?: string,
  options: {
    thinkingMode?: boolean;
    codeGeneration?: boolean;
    complexity?: 'simple' | 'moderate' | 'complex';
  } = {}
) => {
  try {
    console.log('🌊 Starting stream');
    
    const requestBody = {
      message,
      session_id: sessionId || `session_${Date.now()}`,
      thinking_mode: options.thinkingMode || true,
      code_generation: options.codeGeneration || false,
      complexity_level: options.complexity || 'moderate'
    };

    const response = await optimizedServerManager.makeRequest('/api/chat/stream', {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';
    let fullResponse = '';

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
            if (data.type === 'content' && data.text) {
              fullResponse += data.text;
            }
            onChunk(data);
          } catch (e) {
            console.warn('⚠️ Parse error:', line);
          }
        }
      }
    }

    // Store completed conversation
    if (sessionId && fullResponse) {
      sessionMemory.addConversation(sessionId, message, fullResponse, {
        codeGenerated: options.codeGeneration || false,
        complexity: options.complexity || 'moderate'
      });
    }

  } catch (error) {
    console.error('💥 Stream failed:', error);
    throw error;
  }
};

// Quick health check with caching
let healthCache = { result: false, timestamp: 0 };
const HEALTH_CACHE_MS = 30000;

export const checkOptimizedHealth = async (): Promise<boolean> => {
  const now = Date.now();
  
  if (now - healthCache.timestamp < HEALTH_CACHE_MS) {
    return healthCache.result;
  }
  
  try {
    const response = await optimizedServerManager.makeRequest('/api/health');
    const data = await response.json();
    
    healthCache = { result: data.status === 'ok', timestamp: now };
    return healthCache.result;
  } catch (error) {
    console.error('❌ Health check failed:', error);
    healthCache = { result: false, timestamp: now };
    return false;
  }
};

// Server status helpers
export const getServerStatus = () => optimizedServerManager.getStatus();
export const addServerStatusListener = (callback: (status: any) => void) => {
  optimizedServerManager.addStatusListener(callback);
};
export const removeServerStatusListener = (callback: (status: any) => void) => {
  optimizedServerManager.removeStatusListener(callback);
};

// Session management
export const createNewSession = (): string => {
  const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  sessionMemory.createSession(sessionId);
  return sessionId;
};

export const getSessionMemoryStats = () => sessionMemory.getMemoryStats();
export const clearSessionMemory = (sessionId?: string) => {
  if (sessionId) {
    sessionMemory.clearSession(sessionId);
  } else {
    sessionMemory.clearAllSessions();
  }
};

// Fast code generation
export const generateCode = async (prompt: string, sessionId?: string) => {
  return sendOptimizedChatMessage(prompt, sessionId, {
    codeGeneration: true,
    complexity: 'moderate'
  });
};

export const generateQuickComponent = async (componentName: string, sessionId?: string) => {
  const prompt = `Create a React component called ${componentName} with TypeScript and Tailwind CSS.`;
  return sendOptimizedChatMessage(prompt, sessionId, {
    codeGeneration: true,
    complexity: 'simple'
  });
};
