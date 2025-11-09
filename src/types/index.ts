export interface Student {
  id: string;
  name: string;
  email: string;
  batch: string;
  phone: string;
  enrollmentDate: string;
}

export interface Module {
  code: string;
  name: string;
  credits: number;
  lecturer: string;
  semester: number;
  description: string;
}

export interface ModuleRegistration {
  studentId: string;
  moduleCode: string;
  semester: number;
  registeredAt: string;
}
