import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TravelRequestService } from '../../../core/services/travel-request.service';
import { ApprovalService, ApprovalDTO } from '../../../core/services/approval.service';
import { TravelRequest, TripStatus } from '../../../models/travel-request.model';

@Component({
  selector: 'app-approval-queue',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './approval-queue.component.html',
  styleUrl: './approval-queue.component.scss'
})
export class ApprovalQueueComponent implements OnInit {
  pendingRequests: TravelRequest[] = [];
  isLoading = true;
  showModal = false;
  selectedRequest: TravelRequest | null = null;
  modalAction: 'approve' | 'reject' = 'approve';
  comments = '';
  successMessage = '';
  errorMessage = '';
  userRole = '';

  constructor(
    private authService: AuthService,
    private travelService: TravelRequestService,
    private approvalService: ApprovalService
  ) {}

  ngOnInit(): void {
    this.userRole = this.authService.getUserRole() || '';
    this.loadPendingRequests();
  }

  private loadPendingRequests(): void {
    const userId = this.authService.getUserId();
    if (!userId) {
      this.isLoading = false;
      return;
    }

    if (this.userRole === 'finance') {
      this.travelService.getPendingForFinance().subscribe({
        next: (data) => { this.pendingRequests = data; this.isLoading = false; },
        error: () => { this.isLoading = false; }
      });
    } else {
      this.travelService.getPendingForManager(userId).subscribe({
        next: (data) => { this.pendingRequests = data; this.isLoading = false; },
        error: () => { this.isLoading = false; }
      });
    }
  }

  openModal(request: TravelRequest, action: 'approve' | 'reject'): void {
    this.selectedRequest = request;
    this.modalAction = action;
    this.comments = '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedRequest = null;
    this.comments = '';
  }

  confirmAction(): void {
    if (!this.selectedRequest?.id) return;

    const dto: ApprovalDTO = {
      approverId: this.authService.getUserId() || 0,
      comment: this.comments
    };

    const action$ = this.modalAction === 'approve'
      ? (this.userRole === 'finance'
          ? this.approvalService.financeApprove(this.selectedRequest.id, dto)
          : this.approvalService.managerApprove(this.selectedRequest.id, dto))
      : this.approvalService.rejectRequest(this.selectedRequest.id, dto);

    action$.subscribe({
      next: () => {
        this.successMessage = `Request ${this.modalAction === 'approve' ? 'approved' : 'rejected'} successfully!`;
        this.closeModal();
        this.loadPendingRequests();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        this.errorMessage = err.message || 'Action failed.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  formatStatus(status?: TripStatus): string {
    switch (status) {
      case TripStatus.ManagerPending: return 'Pending Manager';
      case TripStatus.FinancePending: return 'Pending Finance';
      default: return status || '';
    }
  }
}
