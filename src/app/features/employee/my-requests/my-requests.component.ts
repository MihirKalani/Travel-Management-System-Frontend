import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TravelRequestService } from '../../../core/services/travel-request.service';
import { TravelRequest, TripStatus } from '../../../models/travel-request.model';

@Component({
  selector: 'app-my-requests',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './my-requests.component.html',
  styleUrl: './my-requests.component.scss'
})
export class MyRequestsComponent implements OnInit {
  requests: TravelRequest[] = [];
  filteredRequests: TravelRequest[] = [];
  isLoading = true;
  activeFilter = 'all';
  successMessage = '';
  errorMessage = '';

  filters = [
    { key: 'all',             label: 'All' },
    { key: TripStatus.Draft,  label: 'Drafts' },
    { key: 'pending',         label: 'Pending' },
    { key: TripStatus.Approved, label: 'Approved' },
    { key: TripStatus.Rejected, label: 'Rejected' }
  ];

  constructor(
    private authService: AuthService,
    private travelService: TravelRequestService
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  private loadRequests(): void {
    const userId = this.authService.getUserId();
    if (!userId) {
      this.isLoading = false;
      return;
    }

    this.travelService.getMyRequests(userId).subscribe({
      next: (data) => {
        this.requests = data;
        this.applyFilter(this.activeFilter);
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  applyFilter(filter: string): void {
    this.activeFilter = filter;
    if (filter === 'all') {
      this.filteredRequests = this.requests;
    } else if (filter === 'pending') {
      this.filteredRequests = this.requests.filter(
        r => r.status === TripStatus.PendingManager || r.status === TripStatus.PendingFinance
      );
    } else {
      this.filteredRequests = this.requests.filter(r => r.status === filter);
    }
  }

  submitRequest(id: number | undefined): void {
    if (!id) return;
    this.travelService.submitRequest(id).subscribe({
      next: () => {
        this.successMessage = 'Request submitted successfully!';
        this.loadRequests();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        this.errorMessage = err.message || 'Failed to submit request.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  deleteDraft(id: number | undefined): void {
    if (!id) return;
    if (confirm('Are you sure you want to delete this draft?')) {
      this.travelService.deleteDraft(id).subscribe({
        next: () => {
          this.successMessage = 'Draft deleted successfully!';
          this.loadRequests();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err) => {
          this.errorMessage = err.message || 'Failed to delete draft.';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
    }
  }

  getStatusClass(status?: TripStatus): string {
    switch (status) {
      case TripStatus.Draft:           return 'badge-draft';
      case TripStatus.PendingManager:
      case TripStatus.PendingFinance:  return 'badge-pending';
      case TripStatus.Approved:        return 'badge-approved';
      case TripStatus.Rejected:        return 'badge-rejected';
      default:                         return 'badge-draft';
    }
  }

  formatStatus(status?: TripStatus): string {
    switch (status) {
      case TripStatus.Draft:          return 'Draft';
      case TripStatus.PendingManager: return 'Pending Manager';
      case TripStatus.PendingFinance: return 'Pending Finance';
      case TripStatus.Approved:       return 'Approved';
      case TripStatus.Rejected:       return 'Rejected';
      default:                        return status || 'Unknown';
    }
  }
}
