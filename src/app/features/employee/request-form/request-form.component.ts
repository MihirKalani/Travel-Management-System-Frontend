import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TravelRequestService } from '../../../core/services/travel-request.service';
import { TravelRequestDTO, TransportMode, TripType, TravelClass } from '../../../models/travel-request.model';

@Component({
  selector: 'app-request-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './request-form.component.html',
  styleUrl: './request-form.component.scss'
})
export class RequestFormComponent implements OnInit {

  // The main request object bounded to the form
  request: TravelRequestDTO = {
    employeeId: 0,
    tripType: TripType.Domestic,
    destination: '',
    startingPlace: '',      // new field
    purpose: '',
    estimatedBudget: null,
    travelFrom: '',
    travelTo: '',
    transportMode: null,
    travelClass: null       // new field (for train only)
  };

  availableTransportModes: TransportMode[] = [];
  availableTripTypes: TripType[] = [];
  
  // Available classes for train travel
  trainClasses = Object.values(TravelClass);

  isLoading = false;
  successMessage = '';
  errorMessage = '';
  userRole = '';

  // Expose enums to template
  readonly TransportMode = TransportMode;
  readonly TripType = TripType;
  readonly TravelClass = TravelClass;

  constructor(
    private authService: AuthService,
    private travelService: TravelRequestService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.request.employeeId = this.authService.getUserId() || 0;
    this.userRole = this.authService.getUserRole() || '';
    
    // Set what options are available based on the user's role
    this.applyRoleRestrictions();
  }

  // Apply policy restrictions based on role
  private applyRoleRestrictions(): void {
    if (this.userRole === 'manager' || this.userRole === 'admin') {
      // Managers can travel domestic or international, by train, road, or air
      this.availableTransportModes = [TransportMode.Train, TransportMode.Road, TransportMode.Air];
      this.availableTripTypes = [TripType.Domestic, TripType.International];
    } else {
      // Employees can only travel domestic, by train or road
      this.availableTransportModes = [TransportMode.Train, TransportMode.Road];
      this.availableTripTypes = [TripType.Domestic];
      // Force domestic trip type since it's the only option
      this.request.tripType = TripType.Domestic;
    }
    
    // Default to first transport option
    if (this.availableTransportModes.length > 0) {
      this.request.transportMode = this.availableTransportModes[0];
    }
  }

  // Called when transport mode changes
  onTransportModeChange(): void {
    // If they switched away from Train, clear the travel class
    if (this.request.transportMode !== TransportMode.Train) {
      this.request.travelClass = null;
    }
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

    // First save as draft, then immediately submit it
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

  // Make sure all required fields are filled properly
  private validateForm(): boolean {
    if (!this.request.startingPlace || !this.request.destination || !this.request.purpose ||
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
    
    // If train is selected, travel class must be selected
    if (this.request.transportMode === TransportMode.Train && !this.request.travelClass) {
      this.errorMessage = 'Please select a travel class for your train journey.';
      return false;
    }
    
    return true;
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
