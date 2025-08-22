
// Enhanced Backend API configuration with multiple domains and Render.com handling
export const API_CONFIG = {
  // Multiple API endpoints for redundancy
  BASE_URLS: [
    'https://neonsparkai.onrender.com', // Primary Render backend
    'http://localhost:3000', // Local development
  ],
  
  // Firebase app domains that can trigger wake-up
  FRONTEND_DOMAINS: [
    'https://neonspark-ai.firebaseapp.com',
    'https://neonspark-ai.web.app',
    'https://neonspark-ai.lovableproject.com',
    'http://localhost:5173'
  ],
  
  TIMEOUT: 60000, // 60 seconds for Render free tier
  WAKE_UP_TIMEOUT: 20000, // 20 seconds for initial wake-up
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 2000,
  RENDER_WAKE_UP_DELAY: 15000, // 15 seconds wait for Render to start
};

// Intelligent server wake-up and connection manager
class RenderServerManager {
  private isWakingUp = false;
  private lastWakeUpAttempt = 0;
  private currentBaseUrl = API_CONFIG.BASE_URLS[0];

  async wakeUpServer(): Promise<boolean> {
    if (this.isWakingUp) {
      console.log('🔄 Server wake-up already in progress...');
      return false;
    }

    const now = Date.now();
    if (now - this.lastWakeUpAttempt < 30000) { // Don't wake up more than once per 30 seconds
      return false;
    }

    this.isWakingUp = true;
    this.lastWakeUpAttempt = now;

    console.log('🌅 Waking up Render server...');
    
    try {
      // Send a simple ping to wake up the server
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.WAKE_UP_TIMEOUT);

      await fetch(`${this.currentBaseUrl}/api/health`, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Cache-Control': 'no-cache',
        }
      });

      clearTimeout(timeoutId);
      console.log('✅ Server is awake!');
      return true;
    } catch (error) {
      console.log('⏰ Server is starting up, please wait...');
      return false;
    } finally {
      this.isWakingUp = false;
    }
  }

  async findWorkingEndpoint(): Promise<string> {
    for (const baseUrl of API_CONFIG.BASE_URLS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch(`${baseUrl}/api/health`, {
          method: 'GET',
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          this.currentBaseUrl = baseUrl;
          console.log(`✅ Using endpoint: ${baseUrl}`);
          return baseUrl;
        }
      } catch (error) {
        console.log(`❌ Endpoint ${baseUrl} not available`);
      }
    }
    
    // Default to first endpoint if none are working
    this.currentBaseUrl = API_CONFIG.BASE_URLS[0];
    return this.currentBaseUrl;
  }

  getCurrentUrl(): string {
    return this.currentBaseUrl;
  }
}

const serverManager = new RenderServerManager();

// Enhanced API call with intelligent retry and human-like error messages
async function makeApiCall(endpoint: string, options: RequestInit = {}, showUserFriendlyErrors = true): Promise<Response> {
  let lastError: Error;

  // First, try to find a working endpoint
  const baseUrl = await serverManager.findWorkingEndpoint();

  for (let attempt = 1; attempt <= API_CONFIG.RETRY_ATTEMPTS; attempt++) {
    try {
      console.log(`🚀 Attempt ${attempt}: Calling ${endpoint}`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

      const response = await fetch(`${baseUrl}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        return response;
      }

      if (response.status === 503 || response.status === 502) {
        // Server is likely sleeping, try to wake it up
        if (attempt === 1) {
          await serverManager.wakeUpServer();
          console.log('⏳ Waiting for server to start...');
          await new Promise(resolve => setTimeout(resolve, API_CONFIG.RENDER_WAKE_UP_DELAY));
        }
      }

      throw new Error(`HTTP ${response.status}: ${response.statusText}`);

    } catch (error) {
      lastError = error as Error;
      console.warn(`⚠️ Attempt ${attempt} failed:`, error);

      if (attempt < API_CONFIG.RETRY_ATTEMPTS) {
        const delay = API_CONFIG.RETRY_DELAY * attempt;
        console.log(`⏳ Retrying in ${delay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  // If all attempts failed, provide human-friendly error
  if (showUserFriendlyErrors) {
    if (lastError.message.includes('fetch') || lastError.message.includes('AbortError')) {
      throw new Error('Sorry for the inconvenience, Server is not available. Try again later.');
    } else if (lastError.message.includes('503') || lastError.message.includes('502')) {
      throw new Error('Sorry for the inconvenience, Server is not available. Try again later.');
    } else {
      throw new Error('Sorry for the inconvenience, Server is not available. Try again later.');
    }
  }

  throw lastError;
}

// Enhanced chat message API with human-like responses and intelligent analysis
export const sendChatMessage = async (
  message: string, 
  thinkingMode: boolean = false, 
  sessionId?: string,
  userPreferences?: any
) => {
  try {
    console.log('💬 Sending message to AI:', { message: message.substring(0, 100), thinkingMode, sessionId });
    
    const response = await makeApiCall('/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        message,
        thinking_mode: thinkingMode,
        session_id: sessionId || null,
        stream: false,
        user_preferences: userPreferences || {},
        human_like_response: true, // New flag for natural responses
        intelligent_analysis: true // Enable intelligent query analysis
      }),
    });

    const data = await response.json();
    console.log('🎯 AI response received:', {
      responseLength: data.response?.length,
      responseType: data.response_type,
      thinkingSteps: data.thinking_steps?.length || 0,
      humanLike: data.human_like_formatting
    });
    
    return data;
  } catch (error) {
    console.error('💥 Chat API failed:', error);
    throw error;
  }
};

// Enhanced stream chat with better error handling
export const streamChatMessage = async (
  message: string, 
  thinkingMode: boolean = false, 
  sessionId?: string,
  onChunk?: (chunk: any) => void,
  userPreferences?: any
) => {
  try {
    console.log('🌊 Starting enhanced stream:', { message: message.substring(0, 100), thinkingMode });
    
    const response = await makeApiCall('/api/chat/stream', {
      method: 'POST',
      body: JSON.stringify({
        message,
        thinking_mode: thinkingMode,
        session_id: sessionId || null,
        user_preferences: userPreferences || {},
        human_like_response: true,
        intelligent_analysis: true
      }),
    }, false); // Don't show user-friendly errors for streaming

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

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
            
            if (data.type === 'server_wake_up') {
              console.log('🌅 Server waking up:', data.message);
            } else if (data.type === 'human_response') {
              console.log('👥 Human-like response:', data.message);
            }
            
            if (onChunk) onChunk(data);
          } catch (e) {
            console.warn('⚠️ Failed to parse chunk:', line);
          }
        }
      }
    }
  } catch (error) {
    console.error('💥 Stream API failed:', error);
    throw error;
  }
};

// Enhanced health check with server status
export const checkBackendHealth = async () => {
  try {
    console.log('🏥 Checking server health...');
    
    // Try to wake up server first if needed
    await serverManager.wakeUpServer();
    
    const response = await makeApiCall('/api/health');
    const data = await response.json();
    
    console.log('📊 Health check result:', {
      status: data.status,
      serverReady: data.ai_processor_ready,
      version: data.version
    });
    
    return data;
  } catch (error) {
    console.error('❌ Health check failed:', error);
    throw error;
  }
};

// Auto wake-up when user visits the site
export const initializeServerConnection = async () => {
  const currentDomain = window.location.origin;
  
  if (API_CONFIG.FRONTEND_DOMAINS.includes(currentDomain)) {
    console.log('🌐 Frontend domain detected, initializing server connection...');
    
    try {
      await serverManager.wakeUpServer();
      await checkBackendHealth();
      console.log('✅ Server connection established');
    } catch (error) {
      console.log('⏰ Server is starting up, will be ready shortly...');
    }
  }
};

// Get session memory and context
export const getSessionMemory = async (sessionId: string) => {
  try {
    const response = await makeApiCall(`/api/session/${sessionId}/memory`);
    if (!response.ok) {
      if (response.status === 404) {
        return null; // Session not found
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('❌ Failed to get session memory:', error);
    return null;
  }
};

// Get enhanced system capabilities
export const getSystemCapabilities = async () => {
  try {
    const response = await makeApiCall('/api/capabilities');
    return await response.json();
  } catch (error) {
    console.error('❌ Failed to get capabilities:', error);
    throw error;
  }
};

// Get enhanced performance metrics
export const getPerformanceMetrics = async () => {
  try {
    const response = await makeApiCall('/api/metrics');
    return await response.json();
  } catch (error) {
    console.error('❌ Failed to get metrics:', error);
    throw error;
  }
};

export const API_ENDPOINTS = {
  CHAT: '/api/chat',
  CHAT_STREAM: '/api/chat/stream',
  HEALTH: '/api/health',
  GENERATE_CODE: '/api/generate-code',
  CAPABILITIES: '/api/capabilities',
  METRICS: '/api/metrics',
  SESSION_MEMORY: '/api/session'
};

// Enhanced response types for TypeScript
export interface EnhancedChatResponse {
  response: string;
  thinking_steps: Array<{
    step: number;
    type: string;
    title: string;
    content: string;
    status: string;
    confidence: number;
  }>;
  analysis: {
    complexity_needed: string;
    format_type: string;
    topic_category: string;
    sentiment: string;
    technical_level: string;
    confidence_score: number;
  };
  format_type: string;
  complexity_level: string;
  topic_continuity: number;
  session_id: string;
  processing_time: number;
  confidence_score: number;
  charts: Array<{ type: string; description: string }>;
  tables: Array<{ type: string; content: string }>;
  code_blocks: Array<{ language: string; code: string }>;
  memory_context: string;
}
