import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { Employee, UserRole } from '../../../models/employee.model';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-management.component.html',
  styleUrl: './employee-management.component.scss'
})
export class EmployeeManagementComponent implements OnInit {
  employees: Employee[] = [];
  isLoading = true;
  showForm = false;
  successMessage = '';
  errorMessage = '';

  roles: UserRole[] = ['employee', 'manager', 'finance', 'admin'];
  selectedRole: UserRole | '' = '';

  // Inline edit state
  editingId: number | null = null;
  editRole: UserRole | '' = '';
  editPassword = '';

  newUser: Partial<Employee> & { passwordHash?: string } = {
    fullName: '',
    email: '',
    passwordHash: '',
    isActive: true
  };

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.adminService.getAllUsers().subscribe({
      next: (data) => {
        this.employees = data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load users.';
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  toggleEditRow(id: number): void {
    if (this.editingId === id) {
      this.editingId = null;
      this.editRole = '';
      this.editPassword = '';
    } else {
      this.editingId = id;
      const emp = this.employees.find(e => e.id === id);
      this.editRole = emp?.role || '';
      this.editPassword = '';
    }
  }

  saveEdit(id: number): void {
    if (!this.editRole) {
      this.errorMessage = 'Please select a role.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }
    const payload: any = { role: this.editRole };
    if (this.editPassword.trim()) {
      payload.passwordHash = this.editPassword;
    }
    this.adminService.updateUser(id, payload).subscribe({
      next: () => {
        this.successMessage = 'User updated successfully!';
        this.editingId = null;
        this.editRole = '';
        this.editPassword = '';
        this.loadUsers();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.errorMessage = 'Failed to update user.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  addUser(): void {
    if (!this.newUser.fullName || !this.newUser.email ||
        !this.newUser.passwordHash || !this.selectedRole) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    const payload: any = { ...this.newUser, role: this.selectedRole };

    this.adminService.addUser(payload).subscribe({
      next: () => {
        this.successMessage = 'User added successfully!';
        this.showForm = false;
        this.resetForm();
        this.loadUsers();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        this.errorMessage = err.message || 'Failed to add user.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  private resetForm(): void {
    this.newUser = { fullName: '', email: '', passwordHash: '', isActive: true };
    this.selectedRole = '';
  }
}
