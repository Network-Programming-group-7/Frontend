import { apiService } from './api.service';
import type { LoginCredentials, Student, AuthState } from '../types';

/**
 * Authentication Service
 */
class AuthService {
  private authState: AuthState = {
    isAuthenticated: false,
    studentId: null,
    user: null,
    loading: false,
    error: null
  };

  private listeners: Set<(state: AuthState) => void> = new Set();

  /**
   * Login with credentials
   */
  public async login(credentials: LoginCredentials): Promise<Student> {
    try {
      this.setLoading(true);
      this.setError(null);

      const user = await apiService.login(credentials);

      // Update auth state
      this.authState = {
        isAuthenticated: true,
        studentId: user.id,
        user,
        loading: false,
        error: null
      };

      // Store in localStorage
      localStorage.setItem('studentId', user.id);
      localStorage.setItem('user', JSON.stringify(user));

      this.notifyListeners();
      return user;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      this.setError(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Logout
   */
  public async logout(): Promise<void> {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear auth state
      this.authState = {
        isAuthenticated: false,
        studentId: null,
        user: null,
        loading: false,
        error: null
      };

      // Clear localStorage
      localStorage.removeItem('studentId');
      localStorage.removeItem('user');

      this.notifyListeners();
    }
  }

  /**
   * Check if user is authenticated
   */
  public isAuthenticated(): boolean {
    return this.authState.isAuthenticated;
  }

  /**
   * Get current user
   */
  public getCurrentUser(): Student | null {
    return this.authState.user;
  }

  /**
   * Get current student ID
   */
  public getStudentId(): string | null {
    return this.authState.studentId;
  }

  /**
   * Get auth state
   */
  public getAuthState(): AuthState {
    return { ...this.authState };
  }

  /**
   * Restore session from localStorage
   */
  public restoreSession(): boolean {
    try {
      const studentId = localStorage.getItem('studentId');
      const userStr = localStorage.getItem('user');

      if (studentId && userStr) {
        const user = JSON.parse(userStr) as Student;

        this.authState = {
          isAuthenticated: true,
          studentId,
          user,
          loading: false,
          error: null
        };

        this.notifyListeners();
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to restore session:', error);
      return false;
    }
  }

  /**
   * Subscribe to auth state changes
   */
  public subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.add(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Set loading state
   */
  private setLoading(loading: boolean): void {
    this.authState.loading = loading;
    this.notifyListeners();
  }

  /**
   * Set error state
   */
  private setError(error: string | null): void {
    this.authState.error = error;
    this.notifyListeners();
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      listener(this.getAuthState());
    });
  }
}

// Export singleton instance
export const authService = new AuthService();
export default AuthService;

