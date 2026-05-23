// User model — aligned to the new 'users' table returned by the backend

export interface Employee {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  department?: Department;
  manager?: Employee;
  isActive: boolean;
  createdAt?: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
}

export type UserRole = 'admin' | 'employee' | 'manager' | 'finance';

export interface LoginRequest {
  email: string;
  password: string;
}
