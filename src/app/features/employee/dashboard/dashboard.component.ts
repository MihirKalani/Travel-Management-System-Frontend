import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TravelRequestService } from '../../../core/services/travel-request.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ExpenseService } from '../../../core/services/expense.service';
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
  
  // Dashboard stats
  stats = {
    total: 0,
    draft: 0,
    pending: 0,
    approved: 0,
    disapproved: 0,
    completed: 0,
    pendingReimbursements: 0 // mainly for finance
  };
  
  unreadNotifications = 0;
  
  isLoading = true;
  hasError = false;
  errorMessage = '';

  // Expose enum to template
  readonly TripStatus = TripStatus;

  constructor(
    private authService: AuthService,
    private travelService: TravelRequestService,
    private notificationService: NotificationService,
    private expenseService: ExpenseService
  ) {}

  ngOnInit(): void {
    this.userName = this.authService.getFullName();
    this.userRole = this.authService.getUserRole() || '';
    
    this.loadNotifications();
    this.loadDashboardData();
  }
  
  private loadNotifications(): void {
    const userId = this.authService.getUserId();
    if (userId) {
      this.notificationService.getUnreadCount(userId).subscribe({
        next: (count) => this.unreadNotifications = count
      });
    }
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
          // A manager's dashboard primarily shows what they need to act on
          this.stats.total = requests.length;
          this.stats.pending = requests.length;
          this.recentRequests = requests.slice(0, 5);
          this.isLoading = false;
        },
        error: handleError
      });
    } else if (this.userRole === 'finance') {
      // Finance needs to see pending travel AND pending expense claims
      this.travelService.getPendingForFinance().subscribe({
        next: (requests) => {
          this.stats.total = requests.length;
          this.stats.pending = requests.length;
          this.recentRequests = requests.slice(0, 5);
          
          // Also fetch pending expense claims
          this.expenseService.getPendingClaims().subscribe({
            next: (claims) => {
              this.stats.pendingReimbursements = claims.length;
              this.isLoading = false;
            },
            error: handleError
          });
        },
        error: handleError
      });
    } else if (this.userRole === 'admin') {
      this.travelService.getAllRequests().subscribe({
        next: (requests) => {
          this.buildStats(requests);
          this.recentRequests = requests.sort((a, b) => new Date(b.createdAt||0).getTime() - new Date(a.createdAt||0).getTime()).slice(0, 5);
          this.isLoading = false;
        },
        error: handleError
      });
    } else {
      // employee
      this.travelService.getMyRequests(userId).subscribe({
        next: (requests) => {
          this.buildStats(requests);
          this.recentRequests = requests.sort((a, b) => new Date(b.createdAt||0).getTime() - new Date(a.createdAt||0).getTime()).slice(0, 5);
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
      r.status === TripStatus.ManagerPending || r.status === TripStatus.FinancePending
    ).length;
    this.stats.approved = requests.filter(r =>
      r.status === TripStatus.ManagerApproved || r.status === TripStatus.FinanceApproved
    ).length;
    this.stats.disapproved = requests.filter(r =>
      r.status === TripStatus.ManagerDisapproved || r.status === TripStatus.FinanceDisapproved
    ).length;
    this.stats.completed = requests.filter(r => r.status === TripStatus.Completed).length;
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
