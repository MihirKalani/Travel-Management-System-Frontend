import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService, ExpenseClaim } from '../../../core/services/expense.service';
import { AuthService } from '../../../core/services/auth.service';
import { TravelRequestService } from '../../../core/services/travel-request.service';
import { TravelRequest, TripStatus } from '../../../models/travel-request.model';

@Component({
  selector: 'app-expense-portal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-portal.component.html',
  styleUrl: './expense-portal.component.scss'
})
export class ExpensePortalComponent implements OnInit {
  showForm = false;
  isLoading = false;
  successMessage = '';
  errorMessage = '';

  // Lists of claims
  myClaims: ExpenseClaim[] = [];
  pendingClaims: ExpenseClaim[] = [];

  // Eligible travel requests for reimbursement (only completed ones without existing claims)
  eligibleRequests: TravelRequest[] = [];

  userRole = '';
  userId = 0;

  // New claim form fields
  expenseForm = {
    travelRequestId: 0,
    totalClaimed: null as number | null
  };

  selectedFile: File | null = null;
  fileName = '';

  constructor(
    private expenseService: ExpenseService,
    private authService: AuthService,
    private travelService: TravelRequestService
  ) { }

  ngOnInit(): void {
    this.userRole = this.authService.getUserRole() || '';
    this.userId = this.authService.getUserId() || 0;
    this.loadData();
  }

  private loadData(): void {
    this.isLoading = true;

    // If user is employee or manager, load their claims and eligible requests
    if (this.userRole === 'employee' || this.userRole === 'manager') {
      this.expenseService.getMyClaims(this.userId).subscribe({
        next: (claims) => {
          this.myClaims = claims;
          this.loadEligibleRequests(claims);
          this.isLoading = false;
        },
        error: () => {
          this.errorMessage = 'Failed to load your claims.';
          this.isLoading = false;
        }
      });
    }

    // If user is finance, load pending claims for approval
    if (this.userRole === 'finance') {
      this.expenseService.getPendingClaims().subscribe({
        next: (claims) => {
          this.pendingClaims = claims;
          this.isLoading = false;
        },
        error: () => {
          this.errorMessage = 'Failed to load pending claims.';
          this.isLoading = false;
        }
      });
    }
  }

  // Load travel requests that are fully approved/completed and don't have claims yet
  private loadEligibleRequests(existingClaims: ExpenseClaim[]): void {
    this.travelService.getMyRequests(this.userId).subscribe({
      next: (requests) => {
        const claimedIds = new Set(existingClaims.map(c => c.travelRequest?.id));
        // Only allow claims for requests that are finance approved or completed
        this.eligibleRequests = requests.filter(r =>
          (r.status === TripStatus.FinanceApproved || r.status === TripStatus.Completed) &&
          !claimedIds.has(r.id)
        );
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        this.errorMessage = 'Only PDF files are allowed for bills.';
        this.selectedFile = null;
        this.fileName = '';
        setTimeout(() => this.errorMessage = '', 3000);
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        this.errorMessage = 'File size must be less than 5MB.';
        this.selectedFile = null;
        this.fileName = '';
        setTimeout(() => this.errorMessage = '', 3000);
        return;
      }
      this.selectedFile = file;
      this.fileName = file.name;
    }
  }

  submitExpense(): void {
    if (!this.expenseForm.travelRequestId || !this.expenseForm.totalClaimed || this.expenseForm.totalClaimed <= 0) {
      this.errorMessage = 'Please select a travel request and enter a valid amount.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    if (!this.selectedFile) {
      this.errorMessage = 'Please upload a PDF bill.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    this.isLoading = true;

    this.expenseService.submitClaim(
      this.expenseForm.travelRequestId,
      this.userId,
      this.expenseForm.totalClaimed,
      this.selectedFile
    ).subscribe({
      next: () => {
        this.successMessage = 'Expense claim submitted successfully!';
        this.showForm = false;
        this.resetForm();
        this.loadData(); // reload claims
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Failed to submit expense claim.';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  // Finance Actions
  approveClaim(claimId: number, claimedAmount: number): void {
    if (confirm(`Approve claim for ₹${claimedAmount}?`)) {
      this.isLoading = true;
      this.expenseService.approveClaim(claimId, this.userId).subscribe({
        next: () => {
          this.successMessage = 'Claim approved successfully and notification sent!';
          this.loadData();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: () => {
          this.isLoading = false;
          this.errorMessage = 'Failed to approve claim.';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
    }
  }

  rejectClaim(claimId: number): void {
    if (confirm('Are you sure you want to reject this claim?')) {
      this.isLoading = true;
      this.expenseService.rejectClaim(claimId, this.userId).subscribe({
        next: () => {
          this.successMessage = 'Claim rejected successfully and notification sent.';
          this.loadData();
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: () => {
          this.isLoading = false;
          this.errorMessage = 'Failed to reject claim.';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
    }
  }

  downloadBill(claimId: number): void {
    // Open the download URL in a new tab/window
    window.open(this.expenseService.getBillDownloadUrl(claimId), '_blank');
  }

  private resetForm(): void {
    this.expenseForm = { travelRequestId: 0, totalClaimed: null };
    this.selectedFile = null;
    this.fileName = '';
  }

  getReimbursementClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved': return 'badge-approved';
      case 'submitted': return 'badge-pending';
      case 'rejected': return 'badge-rejected';
      case 'paid': return 'badge-completed';
      default: return 'badge-draft';
    }
  }
}
