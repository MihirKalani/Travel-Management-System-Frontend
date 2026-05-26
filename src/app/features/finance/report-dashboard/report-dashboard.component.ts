import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TravelRequestService } from '../../../core/services/travel-request.service';
import { TravelRequest, TripStatus } from '../../../models/travel-request.model';

@Component({
  selector: 'app-report-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './report-dashboard.component.html',
  styleUrl: './report-dashboard.component.scss'
})
export class ReportDashboardComponent implements OnInit {
  allRequests: TravelRequest[] = [];
  isLoading = true;

  stats = {
    totalRequests: 0,
    totalBudget: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    avgBudget: 0
  };

  departmentStats: { name: string; count: number; budget: number }[] = [];

  constructor(private travelService: TravelRequestService) {}

  ngOnInit(): void {
    this.loadReportData();
  }

  private loadReportData(): void {
    this.travelService.getAllRequests().subscribe({
      next: (requests) => {
        this.allRequests = requests;
        this.calculateStats(requests);
        this.calculateDepartmentStats(requests);
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  private calculateStats(requests: TravelRequest[]): void {
    this.stats.totalRequests = requests.length;
    this.stats.totalBudget = requests.reduce((sum, r) => sum + (r.estimatedBudget || 0), 0);
    this.stats.approved = requests.filter(r => 
      r.status === TripStatus.ManagerApproved || r.status === TripStatus.FinanceApproved || r.status === TripStatus.Completed
    ).length;
    this.stats.pending = requests.filter(r =>
      r.status === TripStatus.ManagerPending || r.status === TripStatus.FinancePending
    ).length;
    this.stats.rejected = requests.filter(r => 
      r.status === TripStatus.ManagerDisapproved || r.status === TripStatus.FinanceDisapproved || r.status === TripStatus.Cancelled
    ).length;
    this.stats.avgBudget = requests.length > 0 ? this.stats.totalBudget / requests.length : 0;
  }

  private calculateDepartmentStats(requests: TravelRequest[]): void {
    const deptMap = new Map<string, { count: number; budget: number }>();
    requests.forEach(r => {
      // Use requester.department.name from new schema
      const dept = (r.requester as any)?.department?.name || 'Unknown';
      const existing = deptMap.get(dept) || { count: 0, budget: 0 };
      existing.count++;
      existing.budget += r.estimatedBudget || 0;
      deptMap.set(dept, existing);
    });

    this.departmentStats = Array.from(deptMap.entries()).map(([name, data]) => ({
      name,
      count: data.count,
      budget: data.budget
    })).sort((a, b) => b.budget - a.budget);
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
      case TripStatus.ManagerPending:      return 'Pending Manager';
      case TripStatus.ManagerApproved:     return 'Approved by Manager';
      case TripStatus.FinancePending:      return 'Pending Finance';
      case TripStatus.FinanceApproved:     return 'Fully Approved';
      case TripStatus.ManagerDisapproved:  return 'Disapproved by Manager';
      case TripStatus.FinanceDisapproved:  return 'Disapproved by Finance';
      case TripStatus.Cancelled:           return 'Cancelled';
      case TripStatus.Completed:           return 'Completed';
      default: return status || 'Draft';
    }
  }
}
