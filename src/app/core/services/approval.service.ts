import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TravelRequest } from '../../models/travel-request.model';

export interface ApprovalDTO {
  approverId: number;
  comment?: string;
  budgetOverride?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ApprovalService {

  private basePath = '/api/approvals';

  constructor(private http: HttpClient) {}

  managerApprove(requestId: number, dto: ApprovalDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/manager-approve`, dto);
  }

  financeApprove(requestId: number, dto: ApprovalDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/finance-approve`, dto);
  }

  rejectRequest(requestId: number, dto: ApprovalDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/reject`, dto);
  }
}
