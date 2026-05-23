import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TravelRequestService } from '../../../core/services/travel-request.service';
import { TravelRequestDTO, TransportMode, TripType } from '../../../models/travel-request.model';

@Component({
  selector: 'app-request-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './request-form.component.html',
  styleUrl: './request-form.component.scss'
})
export class RequestFormComponent implements OnInit {

  request: TravelRequestDTO = {
    employeeId: 0,
    tripType: TripType.Domestic,
    destination: '',
    purpose: '',
    estimatedBudget: null,
    travelFrom: '',
    travelTo: '',
    transportMode: null
  };

  availableTransportModes: TransportMode[] = [];
  tripTypes = Object.values(TripType);
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  userRole = '';

  // Expose enums to template
  readonly TransportMode = TransportMode;
  readonly TripType = TripType;

  constructor(
    private authService: AuthService,
    private travelService: TravelRequestService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.request.employeeId = this.authService.getUserId() || 0;
    this.userRole = this.authService.getUserRole() || '';
    this.setAvailableTransportModes();
  }

  private setAvailableTransportModes(): void {
    // Policy: employee → train, road only | manager/admin → train, road, air
    if (this.userRole === 'manager' || this.userRole === 'admin') {
      this.availableTransportModes = [TransportMode.Train, TransportMode.Road, TransportMode.Air];
    } else {
      this.availableTransportModes = [TransportMode.Train, TransportMode.Road];
    }
    // Default to first option
    this.request.transportMode = this.availableTransportModes[0];
  }

  saveDraft(): void {
    if (!this.validateForm()) return;
    this.isLoading = true;
    this.clearMessages();

    this.travelService.saveDraft(this.request).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Request saved as draft successfully!';
        setTimeout(() => this.router.navigate(['/my-requests']), 1500);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || err.message || 'Failed to save draft.';
      }
    });
  }

  submitRequest(): void {
    if (!this.validateForm()) return;
    this.isLoading = true;
    this.clearMessages();

    // Save as draft first, then submit
    this.travelService.saveDraft(this.request).subscribe({
      next: (saved: any) => {
        const id = saved?.id;
        if (id) {
          this.travelService.submitRequest(id).subscribe({
            next: () => {
              this.isLoading = false;
              this.successMessage = 'Request submitted successfully!';
              setTimeout(() => this.router.navigate(['/my-requests']), 1500);
            },
            error: (err) => {
              this.isLoading = false;
              this.errorMessage = err.error?.message || 'Failed to submit request.';
            }
          });
        } else {
          this.isLoading = false;
          this.successMessage = 'Request submitted successfully!';
          setTimeout(() => this.router.navigate(['/my-requests']), 1500);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || err.message || 'Failed to save request.';
      }
    });
  }

  private validateForm(): boolean {
    if (!this.request.destination || !this.request.purpose ||
        !this.request.travelFrom || !this.request.travelTo) {
      this.errorMessage = 'Please fill in all required fields.';
      return false;
    }
    if ((this.request.estimatedBudget ?? 0) <= 0) {
      this.errorMessage = 'Estimated budget must be greater than zero.';
      return false;
    }
    if (new Date(this.request.travelFrom) >= new Date(this.request.travelTo)) {
      this.errorMessage = 'End date must be after start date.';
      return false;
    }
    if (!this.request.transportMode) {
      this.errorMessage = 'Please select a transport mode.';
      return false;
    }
    return true;
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
