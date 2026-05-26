// User model — matches the backend User entity

export interface Employee {
  id: number;
  fullName: string;
  email: string;
  userCode?: string;       // unique code like EMP001, MGR002
  phoneNumber?: string;    // phone number of the user
  role: UserRole;
  department?: Department;
  manager?: Employee;      // who is this user's manager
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
