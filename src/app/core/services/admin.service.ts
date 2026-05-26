import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee } from '../../models/employee.model';

// This service handles all admin-related API calls
// like creating users, getting users by role, and fetching managers.
@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private basePath = '/api/admin';

  constructor(private http: HttpClient) {}

  // Add a new user to the system
  addUser(user: Partial<Employee>): Observable<Employee> {
    return this.http.post<Employee>(`${this.basePath}/users`, user);
  }

  // Get all users in the system
  getAllUsers(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.basePath}/users`);
  }

  // Get users filtered by role (for separate tables: employees, managers, finance)
  getUsersByRole(role: string): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.basePath}/users/by-role/${role}`);
  }

  // Get only managers — used for the "Assign Manager" dropdown in the user form
  getManagers(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.basePath}/users/managers`);
  }

  // Update an existing user
  updateUser(id: number, user: Partial<Employee>): Observable<Employee> {
    return this.http.put<Employee>(`${this.basePath}/users/${id}`, user);
  }

  // Get all departments
  getDepartments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.basePath}/departments`);
  }
}
