import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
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
    { key: 'approved',        label: 'Approved' },
    { key: 'disapproved',     label: 'Disapproved' }
  ];

  // Expose enum to template
  readonly TripStatus = TripStatus;

  constructor(
    private authService: AuthService,
    private travelService: TravelRequestService,
    private router: Router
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
        // Sort requests by newest first
        this.requests = data.sort((a, b) => {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        });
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
        r => r.status === TripStatus.ManagerPending || r.status === TripStatus.FinancePending
      );
    } else if (filter === 'approved') {
      this.filteredRequests = this.requests.filter(
        r => r.status === TripStatus.ManagerApproved || r.status === TripStatus.FinanceApproved || r.status === TripStatus.Completed
      );
    } else if (filter === 'disapproved') {
      this.filteredRequests = this.requests.filter(
        r => r.status === TripStatus.ManagerDisapproved || r.status === TripStatus.FinanceDisapproved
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

  createNewFromDisapproved(req: TravelRequest): void {
    // When a request is disapproved, the user must create a NEW request.
    // We navigate them to the new request form.
    // In a more advanced implementation, we could pre-fill the form using state.
    this.router.navigate(['/request/new']);
  }

  getStatusClass(status?: TripStatus): string {
    switch (status) {
      case TripStatus.Draft:               return 'badge-draft';
      case TripStatus.ManagerPending:
      case TripStatus.FinancePending:      return 'badge-pending';
      case TripStatus.ManagerApproved:
      case TripStatus.FinanceApproved:
      case TripStatus.Completed:           return 'badge-approved';
      case TripStatus.ManagerDisapproved:
      case TripStatus.FinanceDisapproved:
      case TripStatus.Cancelled:           return 'badge-rejected';
      default:                             return 'badge-draft';
    }
  }

  formatStatus(status?: TripStatus): string {
    switch (status) {
      case TripStatus.Draft:               return 'Draft';
      case TripStatus.ManagerPending:      return 'Pending Manager';
      case TripStatus.ManagerApproved:     return 'Approved by Manager';
      case TripStatus.FinancePending:      return 'Pending Finance';
      case TripStatus.FinanceApproved:     return 'Fully Approved';
      case TripStatus.ManagerDisapproved:  return 'Disapproved by Manager';
      case TripStatus.FinanceDisapproved:  return 'Disapproved by Finance';
      case TripStatus.Cancelled:           return 'Cancelled';
      case TripStatus.Completed:           return 'Completed';
      default:                             return status || 'Unknown';
    }
  }
}
