import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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
  expenses: any[] = [];
  isLoadingList = false;

  // Expense form fields for new schema (expense_claims + expense_items)
  expenseForm = {
    travelRequestId: 0,
    category: '',
    amount: 0,
    description: '',
    expenseDate: ''
  };

  categories = ['food', 'stay', 'transport', 'other'];

  ngOnInit(): void {
    // ExpenseService will be wired in a future sprint when the backend
    // expense claim API is fully implemented.
    this.isLoadingList = false;
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  submitExpense(): void {
    if (!this.expenseForm.travelRequestId || !this.expenseForm.category || this.expenseForm.amount <= 0) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }
    this.errorMessage = 'Expense submission API is coming soon.';
    setTimeout(() => this.errorMessage = '', 3000);
  }

  private resetForm(): void {
    this.expenseForm = { travelRequestId: 0, category: '', amount: 0, description: '', expenseDate: '' };
  }

  getReimbursementClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved': return 'badge-approved';
      case 'pending': return 'badge-pending';
      case 'rejected': return 'badge-rejected';
      default: return 'badge-draft';
    }
  }
}
