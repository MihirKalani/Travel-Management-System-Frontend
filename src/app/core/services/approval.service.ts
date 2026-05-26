import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TravelRequest } from '../../models/travel-request.model';

// DTO sent to the backend when approving or disapproving a request
export interface ApprovalDTO {
  approverId: number;
  comment?: string;
  budgetOverride?: number;
}

// This service handles approval and disapproval API calls
// for travel requests by managers and finance.
@Injectable({
  providedIn: 'root'
})
export class ApprovalService {

  private basePath = '/api/approvals';

  constructor(private http: HttpClient) {}

  // Manager approves a request — moves it to finance
  managerApprove(requestId: number, dto: ApprovalDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/manager-approve`, dto);
  }

  // Manager disapproves a request — employee needs to submit a new one
  managerDisapprove(requestId: number, dto: ApprovalDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/manager-disapprove`, dto);
  }

  // Finance approves a request — travel is fully approved
  financeApprove(requestId: number, dto: ApprovalDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/finance-approve`, dto);
  }

  // Finance disapproves a request — employee needs to submit a new one
  financeDisapprove(requestId: number, dto: ApprovalDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/finance-disapprove`, dto);
  }

  // Old reject method — kept for backward compatibility
  rejectRequest(requestId: number, dto: ApprovalDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/reject`, dto);
  }
}
