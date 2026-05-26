import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee } from '../../models/employee.model';

// This service handles profile-related API calls.
// Users can view their profile and change their password here.
@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private basePath = '/api/profile';

  constructor(private http: HttpClient) {}

  // Get the profile info for a specific user
  getProfile(userId: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.basePath}/${userId}`);
  }

  // Change the user's password
  changePassword(userId: number, oldPassword: string, newPassword: string): Observable<string> {
    return this.http.put(`${this.basePath}/${userId}/password`,
      { oldPassword, newPassword },
      { responseType: 'text' }
    );
  }
}
