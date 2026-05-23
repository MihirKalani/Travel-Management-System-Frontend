import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Employee, LoginRequest } from '../../models/employee.model';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<Employee | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    // Restore session from sessionStorage
    const stored = sessionStorage.getItem('tms_user');
    if (stored) {
      try {
        this.currentUserSubject.next(JSON.parse(stored));
      } catch {
        sessionStorage.removeItem('tms_user');
      }
    }
  }

  login(credentials: LoginRequest): Observable<Employee> {
    return this.http.post<Employee>('/api/auth/login', credentials).pipe(
      tap(user => {
        sessionStorage.setItem('tms_user', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem('tms_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getCurrentUser(): Employee | null {
    return this.currentUserSubject.value;
  }

  getUserRole(): string | null {
    const user = this.currentUserSubject.value;
    return user?.role || null;
  }

  getUserId(): number | null {
    const user = this.currentUserSubject.value;
    return user?.id || null;
  }

  getFullName(): string {
    const user = this.currentUserSubject.value;
    return user?.fullName || '';
  }
}
