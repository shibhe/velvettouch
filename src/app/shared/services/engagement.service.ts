import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';

export interface ProfileReviewItem {
  reviewId: number;
  targetUserId: number;
  targetNickName: string;
  reviewerUserId: number;
  reviewerNickName: string;
  rating: number;
  comment: string;
  advertiserReply?: string;
  advertiserRepliedAt?: string;
  status: string;
  isVipReviewer: boolean;
  createdAt: string;
}

export interface UserReviewSummary {
  targetUserId: number;
  averageRating: number;
  totalReviews: number;
  starCounts: Record<number, number>;
  reviews: ProfileReviewItem[];
}

export interface FavoriteItem {
  favoriteId: number;
  targetUserId: number;
  nickName: string;
  city: string;
  town: string;
  isAvailable: boolean;
  isVerified: boolean;
  alertOnAvailable: boolean;
  alertOnTouring: boolean;
  createdAt: string;
}

export interface SupportTicketItem {
  ticketId: number;
  userId?: number;
  senderName: string;
  contactInfo: string;
  subject: string;
  message: string;
  status: string;
  assignedToUserId?: number;
  resolutionNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface ExecutiveDashboardKpis {
  totalUsers: number;
  activeListings: number;
  verifiedUsers: number;
  availableNowCount: number;
  pendingVerifications: number;
  openAbuseReports: number;
  criticalAbuseReports: number;
  pendingReviews: number;
  openSupportTickets: number;
  pendingManualPayments: number;
  currentMonthRevenueZar: number;
  totalRevenueZar: number;
  listingsByProvince: Array<{ province: string; listingCount: number }>;
}

@Injectable({
  providedIn: 'root',
})
export class EngagementService {
  private readonly baseUrl = `${Config.baseUrl}Engagement`;

  constructor(private http: HttpClient) {}

  getApprovedReviews(
    targetUserId: number
  ): Observable<ApiResponse<UserReviewSummary>> {
    return this.http.get<ApiResponse<UserReviewSummary>>(
      `${this.baseUrl}/reviews/user/${targetUserId}`
    );
  }

  getRecentApprovedReviews(options?: {
    pageNumber?: number;
    pageSize?: number;
    minRating?: number | null;
    search?: string;
  }): Observable<{
    response: ProfileReviewItem[];
    success: boolean;
    message: string;
    meta?: {
      currentPage: number;
      pageSize: number;
      totalCount: number;
      totalPages: number;
    };
  }> {
    let params = new HttpParams()
      .set('pageNumber', String(options?.pageNumber ?? 1))
      .set('pageSize', String(options?.pageSize ?? 12));
    if (options?.minRating) {
      params = params.set('minRating', String(options.minRating));
    }
    if (options?.search?.trim()) {
      params = params.set('search', options.search.trim());
    }
    return this.http.get<any>(`${this.baseUrl}/reviews/recent`, { params });
  }

  submitReview(payload: {
    targetUserId: number;
    rating: number;
    comment: string;
  }): Observable<ApiResponse<ProfileReviewItem>> {
    return this.http.post<ApiResponse<ProfileReviewItem>>(
      `${this.baseUrl}/reviews`,
      payload
    );
  }

  replyToReview(
    reviewId: number,
    reply: string
  ): Observable<ApiResponse<ProfileReviewItem>> {
    return this.http.put<ApiResponse<ProfileReviewItem>>(
      `${this.baseUrl}/reviews/${reviewId}/reply`,
      { reply }
    );
  }

  disputeReview(reviewId: number): Observable<ApiResponse<ProfileReviewItem>> {
    return this.http.put<ApiResponse<ProfileReviewItem>>(
      `${this.baseUrl}/reviews/${reviewId}/dispute`,
      {}
    );
  }

  getReviewsForModeration(
    status?: string
  ): Observable<ApiResponse<ProfileReviewItem[]>> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<ProfileReviewItem[]>>(
      `${this.baseUrl}/reviews/moderation`,
      { params }
    );
  }

  moderateReview(
    reviewId: number,
    status: 'APPROVED' | 'REJECTED'
  ): Observable<ApiResponse<ProfileReviewItem>> {
    return this.http.put<ApiResponse<ProfileReviewItem>>(
      `${this.baseUrl}/reviews/${reviewId}/moderate`,
      { status }
    );
  }

  getMyFavorites(): Observable<ApiResponse<FavoriteItem[]>> {
    return this.http.get<ApiResponse<FavoriteItem[]>>(
      `${this.baseUrl}/favorites/me`
    );
  }

  toggleFavorite(
    targetUserId: number,
    alertOnAvailable = true,
    alertOnTouring = true
  ): Observable<ApiResponse<{ isFavorited: boolean }>> {
    return this.http.post<ApiResponse<{ isFavorited: boolean }>>(
      `${this.baseUrl}/favorites/toggle`,
      { targetUserId, alertOnAvailable, alertOnTouring }
    );
  }

  createSupportTicket(payload: {
    senderName: string;
    contactInfo: string;
    subject: string;
    message: string;
  }): Observable<ApiResponse<SupportTicketItem>> {
    return this.http.post<ApiResponse<SupportTicketItem>>(
      `${this.baseUrl}/support/tickets`,
      payload
    );
  }

  getSupportTickets(
    status?: string
  ): Observable<ApiResponse<SupportTicketItem[]>> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<SupportTicketItem[]>>(
      `${this.baseUrl}/support/tickets`,
      { params }
    );
  }

  updateSupportTicket(
    ticketId: number,
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED',
    resolutionNotes?: string
  ): Observable<ApiResponse<SupportTicketItem>> {
    return this.http.put<ApiResponse<SupportTicketItem>>(
      `${this.baseUrl}/support/tickets/${ticketId}`,
      { status, resolutionNotes }
    );
  }

  getExecutiveKpis(): Observable<ApiResponse<ExecutiveDashboardKpis>> {
    return this.http.get<ApiResponse<ExecutiveDashboardKpis>>(
      `${this.baseUrl}/admin/kpis`
    );
  }
}
