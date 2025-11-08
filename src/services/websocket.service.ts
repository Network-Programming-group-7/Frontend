import type { WebSocketMessage, ResponseMessage } from '../types';

/**
 * WebSocket Service for real-time communication with proxy server
 */
class WebSocketService {
  private ws: WebSocket | null = null;
  private readonly url: string;
  private reconnectAttempts: number = 0;
  private readonly maxReconnectAttempts: number = 5;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private messageHandlers: Map<string, (data: unknown) => void> = new Map();
  private pendingRequests: Map<string, {
    resolve: (value: unknown) => void;
    reject: (reason: unknown) => void;
    timeout: ReturnType<typeof setTimeout>;
  }> = new Map();
  private connectionPromise: Promise<void> | null = null;
  private isConnecting: boolean = false;

  constructor(url: string = 'ws://localhost:3001') {
    this.url = url;
  }

  /**
   * Connect to WebSocket server
   */
  public connect(): Promise<void> {
    // If already connecting, return the existing promise
    if (this.isConnecting && this.connectionPromise) {
      return this.connectionPromise;
    }

    // If already connected, resolve immediately
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }

    this.isConnecting = true;
    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        console.log('🔗 Connecting to WebSocket server:', this.url);
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('✅ WebSocket connected');
          this.reconnectAttempts = 0;
          this.isConnecting = false;
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          this.isConnecting = false;
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('🔌 WebSocket disconnected');
          this.isConnecting = false;
          this.ws = null;
          this.handleReconnect();
        };

      } catch (error) {
        this.isConnecting = false;
        console.error('❌ Connection error:', error);
        reject(error);
      }
    });

    return this.connectionPromise;
  }

  /**
   * Handle reconnection
   */
  private handleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
      
      console.log(`🔄 Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      this.reconnectTimeout = setTimeout(() => {
        this.connect().catch(console.error);
      }, delay);
    } else {
      console.error('❌ Max reconnection attempts reached');
      // Notify listeners about connection failure
      this.notifyHandlers('CONNECTION_LOST', { error: 'Failed to reconnect' });
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  public disconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    // Clear all pending requests
    this.pendingRequests.forEach(({ reject, timeout }) => {
      clearTimeout(timeout);
      reject(new Error('Connection closed'));
    });
    this.pendingRequests.clear();
  }

  /**
   * Send a message and wait for response
   */
  public async sendRequest<T = unknown>(type: string, data?: unknown): Promise<T> {
    // Ensure connection
    await this.connect();

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected');
    }

    return new Promise((resolve, reject) => {
      const requestId = `${type}_${Date.now()}`;
      
      // Set timeout for request
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error(`Request timeout: ${type}`));
      }, 30000); // 30 second timeout

      // Store pending request
      this.pendingRequests.set(requestId, { 
        resolve: resolve as (value: unknown) => void, 
        reject: reject as (reason: unknown) => void, 
        timeout 
      });

      // Send message
      const message: WebSocketMessage = { type, data };
      this.ws!.send(JSON.stringify(message));
      
      console.log('📤 Sent request:', type);
    });
  }

  /**
   * Handle incoming messages
   */
  private handleMessage(data: string): void {
    try {
      const message: ResponseMessage = JSON.parse(data);
      console.log('📥 Received message:', message.type);

      // Handle different message types
      switch (message.type) {
        case 'LOGIN_SUCCESS':
          this.resolveRequest('LOGIN', message.data);
          this.notifyHandlers('LOGIN_SUCCESS', message);
          break;

        case 'LOGIN_FAILED':
          this.rejectRequest('LOGIN', new Error(message.error || 'Login failed'));
          this.notifyHandlers('LOGIN_FAILED', message);
          break;

        case 'RESPONSE':
          if (message.requestType) {
            if (message.status === 'SUCCESS') {
              this.resolveRequest(message.requestType, message.data);
            } else {
              this.rejectRequest(message.requestType, new Error(message.message || 'Request failed'));
            }
          }
          break;

        case 'NOTIFICATION':
          this.notifyHandlers('NOTIFICATION', message.data);
          break;

        case 'ERROR':
          console.error('Server error:', message.error);
          this.notifyHandlers('ERROR', message);
          break;

        case 'DISCONNECTED':
          this.notifyHandlers('DISCONNECTED', message);
          break;

        default:
          console.warn('Unknown message type:', message.type);
      }

    } catch (error) {
      console.error('❌ Error parsing message:', error);
    }
  }

  /**
   * Resolve pending request
   */
  private resolveRequest(type: string, data: unknown): void {
    // Find matching pending request
    for (const [key, request] of this.pendingRequests.entries()) {
      if (key.startsWith(type)) {
        clearTimeout(request.timeout);
        request.resolve(data);
        this.pendingRequests.delete(key);
        return;
      }
    }
  }

  /**
   * Reject pending request
   */
  private rejectRequest(type: string, error: Error): void {
    // Find matching pending request
    for (const [key, request] of this.pendingRequests.entries()) {
      if (key.startsWith(type)) {
        clearTimeout(request.timeout);
        request.reject(error);
        this.pendingRequests.delete(key);
        return;
      }
    }
  }

  /**
   * Register message handler
   */
  public on(event: string, handler: (data: unknown) => void): void {
    this.messageHandlers.set(event, handler);
  }

  /**
   * Unregister message handler
   */
  public off(event: string): void {
    this.messageHandlers.delete(event);
  }

  /**
   * Notify registered handlers
   */
  private notifyHandlers(event: string, data: unknown): void {
    const handler = this.messageHandlers.get(event);
    if (handler) {
      handler(data);
    }
  }

  /**
   * Check if connected
   */
  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Get connection state
   */
  public getState(): number {
    return this.ws?.readyState ?? WebSocket.CLOSED;
  }
}

// Export singleton instance
export const wsService = new WebSocketService();
export default WebSocketService;

