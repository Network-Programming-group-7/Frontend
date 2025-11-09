/**
 * WebSocket Service for connecting to Java Backend
 * 
 * Since browsers cannot directly connect to TCP sockets,
 * we need a WebSocket layer in the backend.
 */

import type { Student, Module, ModuleRegistration } from '../types';

interface WebSocketMessage {
  type: 'REQUEST' | 'RESPONSE' | 'ERROR';
  action: string;
  data?: any;
  error?: string;
}

class BackendService {
  private ws: WebSocket | null = null;
  private url: string;
  private messageQueue: WebSocketMessage[] = [];
  private pendingRequests: Map<string, {
    resolve: (value: any) => void;
    reject: (error: any) => void;
  }> = new Map();

  constructor(url: string = 'ws://localhost:8003') {
    this.url = url;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('✅ Connected to backend');
          this.flushQueue();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('🔌 Disconnected from backend');
          this.ws = null;
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private handleMessage(data: string) {
    try {
      const message: WebSocketMessage = JSON.parse(data);
      
      if (message.type === 'RESPONSE') {
        const handler = this.pendingRequests.get(message.action);
        if (handler) {
          handler.resolve(message.data);
          this.pendingRequests.delete(message.action);
        }
      } else if (message.type === 'ERROR') {
        const handler = this.pendingRequests.get(message.action);
        if (handler) {
          handler.reject(new Error(message.error));
          this.pendingRequests.delete(message.action);
        }
      }
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  }

  private sendMessage(message: WebSocketMessage): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        this.messageQueue.push(message);
        this.pendingRequests.set(message.action, { resolve, reject });
        return;
      }

      this.pendingRequests.set(message.action, { resolve, reject });
      this.ws.send(JSON.stringify(message));
    });
  }

  private flushQueue() {
    while (this.messageQueue.length > 0 && this.ws?.readyState === WebSocket.OPEN) {
      const message = this.messageQueue.shift()!;
      this.ws.send(JSON.stringify(message));
    }
  }

  // Student Operations
  async getAllStudents(): Promise<Student[]> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'GET_ALL_STUDENTS',
    });
  }

  async getStudent(id: string): Promise<Student> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'GET_STUDENT',
      data: { id },
    });
  }

  async addStudent(student: Omit<Student, 'id'>): Promise<Student> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'ADD_STUDENT',
      data: student,
    });
  }

  async updateStudent(id: string, student: Partial<Student>): Promise<Student> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'UPDATE_STUDENT',
      data: { id, ...student },
    });
  }

  async deleteStudent(id: string): Promise<void> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'DELETE_STUDENT',
      data: { id },
    });
  }

  // Module Operations
  async getAllModules(): Promise<Module[]> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'GET_ALL_MODULES',
    });
  }

  async getModule(code: string): Promise<Module> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'GET_MODULE',
      data: { code },
    });
  }

  async addModule(module: Module): Promise<Module> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'ADD_MODULE',
      data: module,
    });
  }

  async updateModule(code: string, module: Partial<Module>): Promise<Module> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'UPDATE_MODULE',
      data: { code, ...module },
    });
  }

  async deleteModule(code: string): Promise<void> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'DELETE_MODULE',
      data: { code },
    });
  }

  // Module Registration Operations
  async registerModule(registration: Omit<ModuleRegistration, 'registeredAt'>): Promise<ModuleRegistration> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'REGISTER_MODULE',
      data: registration,
    });
  }

  async getStudentRegistrations(studentId: string): Promise<ModuleRegistration[]> {
    return this.sendMessage({
      type: 'REQUEST',
      action: 'GET_STUDENT_REGISTRATIONS',
      data: { studentId },
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// Export singleton instance
export const backendService = new BackendService();
export default backendService;
