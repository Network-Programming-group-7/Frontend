import { wsService } from './websocket.service';
import type {
  LoginCredentials,
  Result,
  Module,
  GPA,
  Student
} from '../types';

/**
 * API Service for communicating with backend through WebSocket proxy
 */
class ApiService {
  private isInitialized: boolean = false;

  /**
   * Initialize the API service
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      await wsService.connect();
      this.isInitialized = true;
      console.log('✅ API Service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize API service:', error);
      throw error;
    }
  }

  /**
   * Login
   */
  public async login(credentials: LoginCredentials): Promise<Student> {
    try {
      await this.initialize();
      
      await wsService.sendRequest<unknown>('LOGIN', {
        username: credentials.username,
        password: credentials.password
      });

      // Return student object
      return {
        id: credentials.username,
        name: credentials.username, // Backend doesn't provide name yet
        email: `${credentials.username}@student.university.edu`,
        role: 'STUDENT'
      };

    } catch (error) {
      console.error('❌ Login failed:', error);
      throw error;
    }
  }

  /**
   * Logout
   */
  public async logout(): Promise<void> {
    try {
      await wsService.sendRequest('LOGOUT');
      wsService.disconnect();
      this.isInitialized = false;
    } catch (error) {
      console.error('❌ Logout failed:', error);
      throw error;
    }
  }

  /**
   * Get all results for logged-in student
   */
  public async getMyResults(): Promise<Result[]> {
    try {
      const data = await wsService.sendRequest<Result[]>('VIEW_MY_RESULTS');
      return data || [];
    } catch (error) {
      console.error('❌ Failed to fetch results:', error);
      throw error;
    }
  }

  /**
   * Get result for specific module
   */
  public async getModuleResult(moduleCode: string): Promise<Result> {
    try {
      const data = await wsService.sendRequest<Result>('VIEW_MODULE_RESULT', moduleCode);
      return data;
    } catch (error) {
      console.error('❌ Failed to fetch module result:', error);
      throw error;
    }
  }

  /**
   * Calculate GPA
   */
  public async calculateGPA(): Promise<GPA> {
    try {
      const data = await wsService.sendRequest<GPA>('CALCULATE_GPA');
      return data;
    } catch (error) {
      console.error('❌ Failed to calculate GPA:', error);
      throw error;
    }
  }

  /**
   * Register for a module
   */
  public async registerModule(moduleCode: string): Promise<void> {
    try {
      await wsService.sendRequest('REGISTER_MODULE', moduleCode);
    } catch (error) {
      console.error('❌ Failed to register module:', error);
      throw error;
    }
  }

  /**
   * Get registered modules
   */
  public async getRegisteredModules(): Promise<Module[]> {
    try {
      const data = await wsService.sendRequest<Module[]>('VIEW_REGISTERED_MODULES');
      return data || [];
    } catch (error) {
      console.error('❌ Failed to fetch registered modules:', error);
      throw error;
    }
  }

  /**
   * Get available modules for registration
   */
  public async getAvailableModules(): Promise<Module[]> {
    try {
      const data = await wsService.sendRequest<Module[]>('VIEW_AVAILABLE_MODULES');
      return data || [];
    } catch (error) {
      console.error('❌ Failed to fetch available modules:', error);
      throw error;
    }
  }

  /**
   * Download transcript
   */
  public async downloadTranscript(): Promise<string> {
    try {
      const data = await wsService.sendRequest<unknown>('DOWNLOAD_TRANSCRIPT');
      
      // Data is byte array from Java, convert to string
      if (Array.isArray(data)) {
        // Convert byte array to string
        return String.fromCharCode(...(data as number[]));
      } else if (typeof data === 'string') {
        return data;
      }
      
      throw new Error('Invalid transcript format');
    } catch (error) {
      console.error('❌ Failed to download transcript:', error);
      throw error;
    }
  }

  /**
   * Register notification handler
   */
  public onNotification(handler: (notification: unknown) => void): void {
    wsService.on('NOTIFICATION', handler);
  }

  /**
   * Register connection lost handler
   */
  public onConnectionLost(handler: () => void): void {
    wsService.on('CONNECTION_LOST', handler);
  }

  /**
   * Check if connected
   */
  public isConnected(): boolean {
    return wsService.isConnected();
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default ApiService;

