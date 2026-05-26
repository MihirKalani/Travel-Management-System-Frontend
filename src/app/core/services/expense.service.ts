import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Expense claim model — matches the backend ExpenseClaim entity
export interface ExpenseClaim {
  id: number;
  travelRequest: any;
  submittedBy: any;
  reimbursementStatus: string;
  totalClaimed: number;
  totalApproved?: number;
  billFileName?: string;
  submittedAt?: string;
  paidAt?: string;
}

// This service handles expense claim API calls.
// Employees submit claims with PDF bills, and finance approves or rejects them.
@Injectable({
  providedIn: 'root'
})
export class ExpenseService {

  private basePath = '/api/expenses';

  constructor(private http: HttpClient) {}

  // Employee submits an expense claim with optional PDF bill file
  submitClaim(travelRequestId: number, userId: number, totalClaimed: number, billFile?: File): Observable<ExpenseClaim> {
    const formData = new FormData();
    formData.append('travelRequestId', travelRequestId.toString());
    formData.append('userId', userId.toString());
    formData.append('totalClaimed', totalClaimed.toString());

    // Attach the PDF file if one was selected
    if (billFile) {
      formData.append('billFile', billFile);
    }

    return this.http.post<ExpenseClaim>(`${this.basePath}/claim`, formData);
  }

  // Finance approves an expense claim
  approveClaim(claimId: number, approverId: number, approvedAmount?: number): Observable<ExpenseClaim> {
    let url = `${this.basePath}/${claimId}/approve?approverId=${approverId}`;
    if (approvedAmount !== undefined) {
      url += `&approvedAmount=${approvedAmount}`;
    }
    return this.http.post<ExpenseClaim>(url, {});
  }

  // Finance rejects an expense claim
  rejectClaim(claimId: number, approverId: number): Observable<ExpenseClaim> {
    return this.http.post<ExpenseClaim>(
      `${this.basePath}/${claimId}/reject?approverId=${approverId}`, {}
    );
  }

  // Finance gets all pending expense claims
  getPendingClaims(): Observable<ExpenseClaim[]> {
    return this.http.get<ExpenseClaim[]>(`${this.basePath}/pending`);
  }

  // Employee gets all their expense claims
  getMyClaims(userId: number): Observable<ExpenseClaim[]> {
    return this.http.get<ExpenseClaim[]>(`${this.basePath}/my/${userId}`);
  }

  // Get the download URL for a bill PDF
  getBillDownloadUrl(claimId: number): string {
    return `${this.basePath}/${claimId}/bill`;
  }
}
