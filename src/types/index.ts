/**
 * TypeScript types matching Java backend models
 */

// ========== User & Authentication ==========

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'LECTURER' | 'ADMIN';
}

export interface Student extends User {
  batchId?: string;
  enrollmentYear?: string;
}

// ========== Academic Models ==========

export interface Result {
  id: string;
  studentId: string;
  moduleCode: string;
  moduleName?: string;
  marks: number;
  grade: string;
  credits: number;
  semester?: string;
  year?: string;
  uploadDate?: string;
}

export interface Module {
  code: string;
  name: string;
  credits: number;
  semester?: string;
  year?: string;
  description?: string;
  lecturerId?: string;
  status?: 'active' | 'completed';
}

export interface GPA {
  value: number;
  totalCredits: number;
  modulesCompleted: number;
}

export interface ModuleRegistration {
  studentId: string;
  moduleCode: string;
  registrationDate?: string;
  status?: string;
}

// ========== Transcript ==========

export interface Transcript {
  studentId: string;
  generatedDate: string;
  results: Result[];
  gpa: GPA;
  classification: string;
  content: string; // The actual transcript text/content
}

// ========== Notifications ==========

export interface Notification {
  id: string;
  message: string;
  timestamp: Date | string;
  type?: 'info' | 'success' | 'warning' | 'error';
  read?: boolean;
}

// ========== API Response ==========

export interface ApiResponse<T = unknown> {
  status: 'SUCCESS' | 'ERROR' | 'FAILED';
  message?: string;
  data?: T;
}

// ========== WebSocket Messages ==========

export interface WebSocketMessage {
  type: string;
  data?: unknown;
}

export interface LoginMessage extends WebSocketMessage {
  type: 'LOGIN';
  username: string;
  password: string;
}

export interface RequestMessage extends WebSocketMessage {
  type: 'VIEW_MY_RESULTS' | 'VIEW_MODULE_RESULT' | 'CALCULATE_GPA' | 
        'REGISTER_MODULE' | 'VIEW_REGISTERED_MODULES' | 
        'VIEW_AVAILABLE_MODULES' | 'DOWNLOAD_TRANSCRIPT' | 'LOGOUT';
  data?: unknown;
}

export interface ResponseMessage extends WebSocketMessage {
  type: 'RESPONSE' | 'LOGIN_SUCCESS' | 'LOGIN_FAILED' | 'ERROR' | 'NOTIFICATION' | 'DISCONNECTED';
  requestType?: string;
  status?: 'SUCCESS' | 'ERROR';
  data?: unknown;
  message?: string;
  error?: string;
}

// ========== UI State ==========

export interface AuthState {
  isAuthenticated: boolean;
  studentId: string | null;
  user: Student | null;
  loading: boolean;
  error: string | null;
}

export interface AppState {
  auth: AuthState;
  results: Result[];
  modules: Module[];
  gpa: GPA | null;
  notifications: Notification[];
  loading: boolean;
  error: string | null;
}

// ========== Filter Options ==========

export interface FilterOptions {
  semester?: string;
  moduleCode?: string;
  year?: string;
}

// ========== Stats ==========

export interface StatsData {
  totalModules: number;
  completedModules: number;
  currentGPA: number;
  totalCredits: number;
  averageMarks?: number;
}
