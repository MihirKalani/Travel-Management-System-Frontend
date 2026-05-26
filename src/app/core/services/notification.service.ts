import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Notification model — matches the backend Notification entity
export interface NotificationItem {
  id: number;
  title: string;
  body: string;
  isRead: boolean;
  relatedEntity?: string;
  relatedId?: number;
  createdAt: string;
}

// This service handles notification-related API calls.
@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private basePath = '/api/notifications';

  constructor(private http: HttpClient) {}

  // Get all notifications for a specific user
  getNotifications(userId: number): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(`${this.basePath}/${userId}`);
  }

  // Get the count of unread notifications
  getUnreadCount(userId: number): Observable<number> {
    return this.http.get<number>(`${this.basePath}/${userId}/unread-count`);
  }

  // Mark a single notification as read
  markAsRead(notificationId: number): Observable<NotificationItem> {
    return this.http.put<NotificationItem>(`${this.basePath}/${notificationId}/read`, {});
  }

  // Mark all notifications as read
  markAllAsRead(userId: number): Observable<string> {
    return this.http.put(`${this.basePath}/${userId}/read-all`, {}, { responseType: 'text' });
  }
}
