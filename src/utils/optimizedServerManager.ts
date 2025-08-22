
interface ServerStatus {
  status: 'connecting' | 'connected' | 'error' | 'offline';
  currentUrl: string;
  responseTime: number;
  lastChecked: number;
}

interface ConnectionConfig {
  timeout: number;
  maxRetries: number;
  retryDelay: number;
  healthCheckInterval: number;
}

class OptimizedServerManager {
  private baseUrls = [
    'https://neonsparkai.onrender.com',
    'http://localhost:3000'
  ];
  
  private currentUrlIndex = 0;
  private status: ServerStatus = {
    status: 'connecting',
    currentUrl: '',
    responseTime: 0,
    lastChecked: 0
  };
  
  private config: ConnectionConfig = {
    timeout: 15000,
    maxRetries: 2,
    retryDelay: 3000,
    healthCheckInterval: 30000
  };
  
  private statusListeners: ((status: ServerStatus) => void)[] = [];
  private healthCheckTimer: NodeJS.Timeout | null = null;
  private isInitializing = false;

  async initialize(): Promise<boolean> {
    if (this.isInitializing) return false;
    
    this.isInitializing = true;
    this.updateStatus('connecting', '', 0);
    
    try {
      const result = await this.findBestEndpoint();
      if (result.success) {
        this.currentUrlIndex = result.urlIndex;
        this.updateStatus('connected', this.getCurrentUrl(), result.responseTime);
        this.startHealthCheck();
        return true;
      } else {
        this.updateStatus('error', '', 0);
        return false;
      }
    } finally {
      this.isInitializing = false;
    }
  }

  private async findBestEndpoint(): Promise<{ success: boolean; urlIndex: number; responseTime: number }> {
    const testPromises = this.baseUrls.map(async (url, index) => {
      try {
        const startTime = Date.now();
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

        const response = await fetch(`${url}/api/health`, {
          method: 'GET',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' }
        });

        clearTimeout(timeoutId);
        const responseTime = Date.now() - startTime;

        if (response.ok) {
          return { success: true, index, responseTime, url };
        }
        throw new Error(`HTTP ${response.status}`);
      } catch (error) {
        console.log(`❌ Endpoint ${url} failed:`, error);
        return { success: false, index, responseTime: 0, url };
      }
    });

    const results = await Promise.all(testPromises);
    const successfulResults = results.filter(r => r.success);

    if (successfulResults.length > 0) {
      // Choose the fastest responding server
      const best = successfulResults.reduce((prev, current) => 
        current.responseTime < prev.responseTime ? current : prev
      );
      console.log(`✅ Best endpoint: ${best.url} (${best.responseTime}ms)`);
      return { success: true, urlIndex: best.index, responseTime: best.responseTime };
    }

    return { success: false, urlIndex: 0, responseTime: 0 };
  }

  private startHealthCheck(): void {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
    }

    this.healthCheckTimer = setInterval(async () => {
      await this.performHealthCheck();
    }, this.config.healthCheckInterval);
  }

  private async performHealthCheck(): Promise<void> {
    try {
      const startTime = Date.now();
      const response = await fetch(`${this.getCurrentUrl()}/api/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      });

      const responseTime = Date.now() - startTime;

      if (response.ok) {
        this.updateStatus('connected', this.getCurrentUrl(), responseTime);
      } else {
        throw new Error('Health check failed');
      }
    } catch (error) {
      console.warn('Health check failed, attempting reconnection');
      this.updateStatus('error', this.getCurrentUrl(), 0);
      await this.initialize();
    }
  }

  async makeRequest(endpoint: string, options: RequestInit = {}): Promise<Response> {
    if (this.status.status !== 'connected') {
      const connected = await this.initialize();
      if (!connected) {
        throw new Error('No servers available');
      }
    }

    const url = `${this.getCurrentUrl()}${endpoint}`;
    
    for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
      try {
        const response = await fetch(url, {
          ...options,
          signal: AbortSignal.timeout(this.config.timeout),
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
          },
        });

        if (response.ok) {
          return response;
        }

        if (response.status >= 500 && attempt < this.config.maxRetries) {
          console.log(`Server error ${response.status}, retrying...`);
          await new Promise(resolve => setTimeout(resolve, this.config.retryDelay));
          continue;
        }

        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      } catch (error) {
        if (attempt < this.config.maxRetries) {
          console.log(`Attempt ${attempt} failed, retrying...`);
          await new Promise(resolve => setTimeout(resolve, this.config.retryDelay));
        } else {
          this.updateStatus('error', this.getCurrentUrl(), 0);
          throw error;
        }
      }
    }

    throw new Error('All retry attempts failed');
  }

  private updateStatus(status: ServerStatus['status'], url: string, responseTime: number): void {
    this.status = {
      status,
      currentUrl: url,
      responseTime,
      lastChecked: Date.now()
    };
    
    this.statusListeners.forEach(listener => listener(this.status));
  }

  getCurrentUrl(): string {
    return this.baseUrls[this.currentUrlIndex];
  }

  getStatus(): ServerStatus {
    return { ...this.status };
  }

  addStatusListener(callback: (status: ServerStatus) => void): void {
    this.statusListeners.push(callback);
  }

  removeStatusListener(callback: (status: ServerStatus) => void): void {
    this.statusListeners = this.statusListeners.filter(l => l !== callback);
  }

  destroy(): void {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
      this.healthCheckTimer = null;
    }
    this.statusListeners = [];
  }
}

export const optimizedServerManager = new OptimizedServerManager();
export default optimizedServerManager;
