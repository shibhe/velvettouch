import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';

export interface SendDirectMessagePayload {
  recipientUserId: number;
  bookingDate?: string | null;
  durationLabel?: string;
  locationType?: string;
  body: string;
}

export interface DirectMessageItem {
  messageId: number;
  senderUserId: number;
  senderNickName: string;
  recipientUserId: number;
  recipientNickName: string;
  bookingDate?: string;
  durationLabel?: string;
  locationType?: string;
  body: string;
  isRead: boolean;
  isVipSender?: boolean;
  createdAt: string;
}

export interface MessageThreadSummary {
  otherUserId: number;
  otherNickName: string;
  otherIsVip?: boolean;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface ProfileStoryItem {
  storyId: number;
  userId: number;
  nickName: string;
  city: string;
  mediaType: 'IMAGE' | 'VIDEO' | string;
  mediaData?: string;
  mediaUrl?: string;
  caption?: string;
  viewCount: number;
  createdAt: string;
  expiresAt: string;
}

export interface PromoCodeItem {
  promoCodeId: number;
  code: string;
  discountType: 'PERCENT' | 'FIXED_ZAR' | string;
  discountValue: number;
  maxRedemptions: number;
  redemptionCount: number;
  expiresAt?: string;
  isActive: boolean;
}

export interface ValidatePromoResult {
  valid: boolean;
  code: string;
  discountType: string;
  discountValue: number;
  discountAmountZar: number;
  finalAmountZar: number;
}

export interface BannerAdItem {
  bannerId: number;
  title: string;
  imageUrl: string;
  targetUrl: string;
  province?: string;
  city?: string;
  placement: string;
  startsAt: string;
  endsAt: string;
  impressions: number;
  clicks: number;
  isActive: boolean;
}

export interface NotificationItem {
  notificationId: number;
  notificationType: string;
  channel: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const LOW_DATA_KEY = 'velvettouch_low_data_mode';

@Injectable({
  providedIn: 'root',
})
export class PlatformExtrasService {
  private readonly baseUrl = `${Config.baseUrl}Platform`;
  private readonly lowDataSubject = new BehaviorSubject<boolean>(
    this.readLowDataPreference()
  );

  readonly lowDataMode$ = this.lowDataSubject.asObservable();

  constructor(private http: HttpClient) {
    this.applyLowDataBodyClass(this.lowDataSubject.value);
  }

  // --- Mobile UX: Low-Data Mode & Quick Exit ---

  get isLowDataMode(): boolean {
    return this.lowDataSubject.value;
  }

  toggleLowDataMode(): boolean {
    const next = !this.lowDataSubject.value;
    try {
      localStorage.setItem(LOW_DATA_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    this.lowDataSubject.next(next);
    this.applyLowDataBodyClass(next);
    return next;
  }

  quickExit(): void {
    window.location.replace('https://www.google.co.za');
  }

  private readLowDataPreference(): boolean {
    try {
      return localStorage.getItem(LOW_DATA_KEY) === '1';
    } catch {
      return false;
    }
  }

  private applyLowDataBodyClass(enabled: boolean): void {
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('low-data-mode', enabled);
    }
  }

  // --- Discreet In-App Messaging & Booking Inquiries ---

  sendMessage(
    payload: SendDirectMessagePayload
  ): Observable<ApiResponse<DirectMessageItem>> {
    return this.http.post<ApiResponse<DirectMessageItem>>(
      `${this.baseUrl}/messages`,
      payload
    );
  }

  getMyThreads(): Observable<ApiResponse<MessageThreadSummary[]>> {
    return this.http.get<ApiResponse<MessageThreadSummary[]>>(
      `${this.baseUrl}/messages/threads`
    );
  }

  getThreadMessages(
    otherUserId: number
  ): Observable<ApiResponse<DirectMessageItem[]>> {
    return this.http.get<ApiResponse<DirectMessageItem[]>>(
      `${this.baseUrl}/messages/thread/${otherUserId}`
    );
  }

  markThreadRead(otherUserId: number): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(
      `${this.baseUrl}/messages/thread/${otherUserId}/read`,
      {}
    );
  }

  // --- 24-Hour Stories & Video Intros ---

  getActiveStories(city?: string): Observable<ApiResponse<ProfileStoryItem[]>> {
    let params = new HttpParams();
    if (city) params = params.set('city', city);
    return this.http.get<ApiResponse<ProfileStoryItem[]>>(
      `${this.baseUrl}/stories`,
      { params }
    );
  }

  publishStory(payload: {
    mediaType: 'IMAGE' | 'VIDEO';
    mediaData?: string;
    mediaUrl?: string;
    caption?: string;
  }): Observable<ApiResponse<ProfileStoryItem>> {
    return this.http.post<ApiResponse<ProfileStoryItem>>(
      `${this.baseUrl}/stories`,
      payload
    );
  }

  recordStoryView(storyId: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/stories/${storyId}/view`,
      {}
    );
  }

  deleteStory(storyId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(
      `${this.baseUrl}/stories/${storyId}`
    );
  }

  // --- Promo Codes ---

  getPromoCodes(): Observable<ApiResponse<PromoCodeItem[]>> {
    return this.http.get<ApiResponse<PromoCodeItem[]>>(
      `${this.baseUrl}/promos`
    );
  }

  createPromoCode(payload: {
    code: string;
    discountType: 'PERCENT' | 'FIXED_ZAR';
    discountValue: number;
    maxRedemptions: number;
    expiresAt?: string | null;
  }): Observable<ApiResponse<PromoCodeItem>> {
    return this.http.post<ApiResponse<PromoCodeItem>>(
      `${this.baseUrl}/promos`,
      payload
    );
  }

  deactivatePromoCode(promoCodeId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(
      `${this.baseUrl}/promos/${promoCodeId}`
    );
  }

  validatePromoCode(
    code: string,
    amount = 0
  ): Observable<ApiResponse<ValidatePromoResult>> {
    const params = new HttpParams()
      .set('code', code)
      .set('amount', String(amount));
    return this.http.get<ApiResponse<ValidatePromoResult>>(
      `${this.baseUrl}/promos/validate`,
      { params }
    );
  }

  // --- City Banner Ads ---

  getActiveBanners(
    province?: string,
    city?: string,
    placement?: string
  ): Observable<ApiResponse<BannerAdItem[]>> {
    let params = new HttpParams();
    if (province) params = params.set('province', province);
    if (city) params = params.set('city', city);
    if (placement) params = params.set('placement', placement);
    return this.http.get<ApiResponse<BannerAdItem[]>>(
      `${this.baseUrl}/banners`,
      { params }
    );
  }

  getAllBanners(): Observable<ApiResponse<BannerAdItem[]>> {
    return this.http.get<ApiResponse<BannerAdItem[]>>(
      `${this.baseUrl}/banners/all`
    );
  }

  createBanner(payload: {
    title: string;
    imageUrl: string;
    targetUrl: string;
    province?: string;
    city?: string;
    placement: string;
    startsAt?: string;
    endsAt?: string;
  }): Observable<ApiResponse<BannerAdItem>> {
    return this.http.post<ApiResponse<BannerAdItem>>(
      `${this.baseUrl}/banners`,
      payload
    );
  }

  deactivateBanner(bannerId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(
      `${this.baseUrl}/banners/${bannerId}`
    );
  }

  trackBannerClick(bannerId: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/banners/${bannerId}/click`,
      {}
    );
  }

  // --- Notifications ---

  getMyNotifications(
    unreadOnly = false
  ): Observable<ApiResponse<NotificationItem[]>> {
    const params = new HttpParams().set('unreadOnly', String(unreadOnly));
    return this.http.get<ApiResponse<NotificationItem[]>>(
      `${this.baseUrl}/notifications/me`,
      { params }
    );
  }

  markNotificationRead(notificationId: number): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(
      `${this.baseUrl}/notifications/${notificationId}/read`,
      {}
    );
  }

  markAllNotificationsRead(): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(
      `${this.baseUrl}/notifications/read-all`,
      {}
    );
  }
}
