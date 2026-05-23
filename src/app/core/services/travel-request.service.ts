import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TravelRequest, TravelRequestDTO } from '../../models/travel-request.model';

@Injectable({
  providedIn: 'root'
})
export class TravelRequestService {

  private basePath = '/api/travel-requests';

  constructor(private http: HttpClient) {}

  saveDraft(dto: TravelRequestDTO): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/draft`, dto);
  }

  submitRequest(requestId: number): Observable<TravelRequest> {
    return this.http.post<TravelRequest>(`${this.basePath}/${requestId}/submit`, {});
  }

  deleteDraft(requestId: number): Observable<void> {
    return this.http.delete<void>(`${this.basePath}/${requestId}`);
  }

  getMyRequests(userId: number): Observable<TravelRequest[]> {
    return this.http.get<TravelRequest[]>(`${this.basePath}/employee/${userId}`);
  }

  getRequestById(id: number): Observable<TravelRequest> {
    return this.http.get<TravelRequest>(`${this.basePath}/${id}`);
  }

  getAllRequests(): Observable<TravelRequest[]> {
    return this.http.get<TravelRequest[]>(this.basePath);
  }

  getPendingForManager(managerId: number): Observable<TravelRequest[]> {
    return this.http.get<TravelRequest[]>(`${this.basePath}/pending/manager/${managerId}`);
  }

  getPendingForFinance(): Observable<TravelRequest[]> {
    return this.http.get<TravelRequest[]>(`${this.basePath}/pending/finance`);
  }
}
