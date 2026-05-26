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

  // All users in the system (displayed in a single table)
  users: Employee[] = [];

  // All managers in the system — used for the "Assign Manager" dropdown
  managers: Employee[] = [];

  // All departments — used for the department dropdown
  departments: any[] = [];

  isLoading = true;
  showForm = false;
  successMessage = '';
  errorMessage = '';

  // Available roles in the system
  roles: UserRole[] = ['employee', 'manager', 'finance', 'admin'];
  selectedRole: UserRole | '' = '';

  // Inline edit state
  editingId: number | null = null;
  editRole: UserRole | '' = '';
  editPassword = '';

  // New user form fields
  newUser: Partial<Employee> & { passwordHash?: string } = {
    fullName: '',
    email: '',
    userCode: '',
    phoneNumber: '',
    passwordHash: '',
    isActive: true
  };

  // Manager ID selected in the dropdown (only for employees)
  selectedManagerId: number | null = null;

  // Department ID selected in the dropdown
  selectedDepartmentId: number | null = null;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadAllData();
  }

  // Load all users and departments
  private loadAllData(): void {
    this.isLoading = true;

    this.adminService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        // Filter out managers for the dropdown
        this.managers = data.filter(u => u.role === 'manager');
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load users.';
      }
    });

    // Load departments for the dropdown
    this.adminService.getDepartments().subscribe({
      next: (data) => this.departments = data,
      error: () => {} // silently fail — departments are optional
    });
  }

  // Show or hide the Add User form
  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  // Open/close the inline edit row for a user
  toggleEditRow(id: number): void {
    if (this.editingId === id) {
      this.editingId = null;
      this.editRole = '';
      this.editPassword = '';
    } else {
      this.editingId = id;
      const emp = this.users.find(e => e.id === id);
      this.editRole = emp?.role || '';
      this.editPassword = '';
    }
  }

  // Save changes from the inline edit row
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
        this.loadAllData();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.errorMessage = 'Failed to update user.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  // Called when the Add User form is submitted
  addUser(): void {
    if (!this.newUser.fullName || !this.newUser.email ||
        !this.newUser.passwordHash || !this.selectedRole) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    // Build the payload to send to the backend
    const payload: any = {
      fullName: this.newUser.fullName,
      email: this.newUser.email,
      userCode: this.newUser.userCode,       // will be uppercased by backend
      phoneNumber: this.newUser.phoneNumber,
      passwordHash: this.newUser.passwordHash,
      role: this.selectedRole,
      isActive: true
    };

    // If admin selected a department, include it
    if (this.selectedDepartmentId) {
      payload.department = { id: this.selectedDepartmentId };
    }

    // If the role is "employee" and a manager was selected, include the manager
    if (this.selectedRole === 'employee' && this.selectedManagerId) {
      payload.manager = { id: this.selectedManagerId };
    }

    this.adminService.addUser(payload).subscribe({
      next: () => {
        this.successMessage = 'User added successfully!';
        this.showForm = false;
        this.resetForm();
        this.loadAllData();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || err.message || 'Failed to add user.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  // Clear the form back to empty
  private resetForm(): void {
    this.newUser = {
      fullName: '',
      email: '',
      userCode: '',
      phoneNumber: '',
      passwordHash: '',
      isActive: true
    };
    this.selectedRole = '';
    this.selectedManagerId = null;
    this.selectedDepartmentId = null;
  }
}
