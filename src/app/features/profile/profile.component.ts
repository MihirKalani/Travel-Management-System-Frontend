import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { Employee } from '../../models/employee.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {

  // The user's profile data loaded from the backend
  profile: Employee | null = null;
  isLoading = true;
  successMessage = '';
  errorMessage = '';

  // Password change form fields
  showPasswordForm = false;
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';

  constructor(
    private authService: AuthService,
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  // Load the current user's profile from the backend
  private loadProfile(): void {
    const userId = this.authService.getUserId();
    if (!userId) {
      this.isLoading = false;
      this.errorMessage = 'Session expired. Please log in again.';
      return;
    }

    this.profileService.getProfile(userId).subscribe({
      next: (data: Employee) => {
        this.profile = data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load profile.';
      }
    });
  }

  // Show or hide the password change form
  togglePasswordForm(): void {
    this.showPasswordForm = !this.showPasswordForm;
    if (!this.showPasswordForm) {
      this.oldPassword = '';
      this.newPassword = '';
      this.confirmPassword = '';
    }
  }

  // Submit the password change
  changePassword(): void {
    // Check that all fields are filled
    if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
      this.errorMessage = 'Please fill in all password fields.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    // Check that new password and confirm password match
    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'New password and confirm password do not match.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    const userId = this.authService.getUserId();
    if (!userId) return;

    this.profileService.changePassword(userId, this.oldPassword, this.newPassword).subscribe({
      next: () => {
        this.successMessage = 'Password changed successfully!';
        this.showPasswordForm = false;
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err: any) => {
        this.errorMessage = err.error || 'Failed to change password.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }
}
