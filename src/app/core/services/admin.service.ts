import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee } from '../../models/employee.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private basePath = '/api/admin';

  constructor(private http: HttpClient) {}

  addUser(user: Partial<Employee>): Observable<Employee> {
    return this.http.post<Employee>(`${this.basePath}/users`, user);
  }

  getAllUsers(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.basePath}/users`);
  }

  updateUser(id: number, user: Partial<Employee>): Observable<Employee> {
    return this.http.put<Employee>(`${this.basePath}/users/${id}`, user);
  }

  getDepartments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.basePath}/departments`);
  }
}
