
class ServerManager {
  private baseUrls = [
    'https://neonsparkai.onrender.com',
    'https://neonspark-ai.firebaseapp.com',
    'https://neonspark-ai.web.app'
  ];
  private currentUrlIndex = 0;
  private status: 'connecting' | 'connected' | 'error' | 'sleeping' = 'connecting';
  private statusListeners: ((status: string) => void)[] = [];
  private retryCount = 0;
  private maxRetries = 3;
  private retryDelay = 5000;

  async initialize() {
    this.setStatus('connecting');
    
    for (let i = 0; i < this.baseUrls.length; i++) {
      try {
        await this.tryConnection(this.baseUrls[i]);
        this.currentUrlIndex = i;
        this.setStatus('connected');
        this.retryCount = 0;
        return;
      } catch (error) {
        console.log(`Failed to connect to ${this.baseUrls[i]}, trying next...`);
        continue;
      }
    }
    
    this.setStatus('error');
    this.scheduleRetry();
  }

  private async tryConnection(url: string): Promise<void> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(`${url}/health`, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Wake up the server if it's sleeping (Render.com specific)
      if (url.includes('onrender.com')) {
        await this.wakeUpRenderServer(url);
      }
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private async wakeUpRenderServer(url: string): Promise<void> {
    try {
      // Make multiple requests to ensure server wakes up
      const wakeUpPromises = Array(3).fill(0).map(() => 
        fetch(`${url}/wake-up`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        }).catch(() => {}) // Ignore errors during wake-up
      );
      
      await Promise.all(wakeUpPromises);
      
      // Wait a bit for server to fully wake up
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.log('Wake-up attempt completed');
    }
  }

  private scheduleRetry() {
    if (this.retryCount < this.maxRetries) {
      this.retryCount++;
      console.log(`Scheduling retry ${this.retryCount}/${this.maxRetries} in ${this.retryDelay}ms`);
      
      setTimeout(() => {
        this.initialize();
      }, this.retryDelay);
      
      this.retryDelay *= 1.5; // Exponential backoff
    }
  }

  private setStatus(status: 'connecting' | 'connected' | 'error' | 'sleeping') {
    this.status = status;
    this.statusListeners.forEach(listener => listener(status));
  }

  addStatusListener(callback: (status: string) => void) {
    this.statusListeners.push(callback);
  }

  removeStatusListener(callback: (status: string) => void) {
    this.statusListeners = this.statusListeners.filter(listener => listener !== callback);
  }

  getCurrentUrl(): string {
    return this.baseUrls[this.currentUrlIndex];
  }

  getStatus(): string {
    return this.status;
  }

  async makeRequest(endpoint: string, options: RequestInit = {}): Promise<Response> {
    if (this.status !== 'connected') {
      await this.initialize();
    }

    const url = `${this.getCurrentUrl()}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok && response.status >= 500) {
        this.setStatus('error');
        throw new Error(`Server error: ${response.status}`);
      }

      return response;
    } catch (error) {
      this.setStatus('error');
      this.scheduleRetry();
      throw error;
    }
  }
}

const serverManager = new ServerManager();
export default serverManager;
