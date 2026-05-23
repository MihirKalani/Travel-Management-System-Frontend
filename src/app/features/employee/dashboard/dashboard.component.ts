import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TravelRequestService } from '../../../core/services/travel-request.service';
import { TravelRequest, TripStatus } from '../../../models/travel-request.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  userName = '';
  userRole = '';
  recentRequests: TravelRequest[] = [];
  stats = {
    total: 0,
    draft: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };
  isLoading = true;
  hasError = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private travelService: TravelRequestService
  ) {}

  ngOnInit(): void {
    this.userName = this.authService.getFullName();
    this.userRole = this.authService.getUserRole() || '';
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    const userId = this.authService.getUserId();
    if (!userId) {
      this.isLoading = false;
      this.hasError = true;
      this.errorMessage = 'Session expired. Please log in again.';
      return;
    }

    const handleError = () => {
      this.isLoading = false;
      this.hasError = true;
      this.errorMessage = 'Could not load dashboard data. Please check your connection.';
    };

    if (this.userRole === 'manager') {
      this.travelService.getPendingForManager(userId).subscribe({
        next: (requests) => {
          this.buildStats(requests);
          this.recentRequests = requests.slice(0, 5);
          this.isLoading = false;
        },
        error: handleError
      });
    } else if (this.userRole === 'finance') {
      this.travelService.getPendingForFinance().subscribe({
        next: (requests) => {
          this.stats.total = requests.length;
          this.stats.pending = requests.length;
          this.recentRequests = requests.slice(0, 5);
          this.isLoading = false;
        },
        error: handleError
      });
    } else if (this.userRole === 'admin') {
      this.travelService.getAllRequests().subscribe({
        next: (requests) => {
          this.buildStats(requests);
          this.recentRequests = requests.slice(0, 5);
          this.isLoading = false;
        },
        error: handleError
      });
    } else {
      // employee
      this.travelService.getMyRequests(userId).subscribe({
        next: (requests) => {
          this.buildStats(requests);
          this.recentRequests = requests.slice(0, 5);
          this.isLoading = false;
        },
        error: handleError
      });
    }
  }

  private buildStats(requests: TravelRequest[]): void {
    this.stats.total    = requests.length;
    this.stats.draft    = requests.filter(r => r.status === TripStatus.Draft).length;
    this.stats.pending  = requests.filter(r =>
      r.status === TripStatus.PendingManager || r.status === TripStatus.PendingFinance
    ).length;
    this.stats.approved = requests.filter(r => r.status === TripStatus.Approved).length;
    this.stats.rejected = requests.filter(r => r.status === TripStatus.Rejected).length;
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
      case TripStatus.Cancelled:      return 'Cancelled';
      case TripStatus.Completed:      return 'Completed';
      default:                        return status || 'Unknown';
    }
  }
}
