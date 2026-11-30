import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';

export interface DirectorySearchRequest {
  keyword?: string;
  province?: string;
  city?: string;
  town?: string;
  genderId?: number | null;
  hair?: string;
  eyes?: string;
  minAge?: number | null;
  maxAge?: number | null;
  canTravel?: boolean | null;
  availableNowOnly?: boolean;
  verifiedOnly?: boolean;
  touringOnly?: boolean;
  latitude?: number | null;
  longitude?: number | null;
  radiusKm?: number | null;
  sortBy?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface TouringScheduleItem {
  touringScheduleId: number;
  userId: number;
  nickName: string;
  province: string;
  city: string;
  town?: string;
  startDate: string;
  endDate: string;
  notes?: string;
  isActive: boolean;
}

export interface DirectoryListingItem {
  id: number;
  nickName: string;
  slug: string;
  age: number;
  genderId?: number;
  province: string;
  city: string;
  town: string;
  picture?: string;
  isAvailable: boolean;
  availableUntil?: string;
  availabilityMessage?: string;
  isVerified: boolean;
  canTravel: boolean;
  hair: string;
  eyes: string;
  bust: string;
  roleName: string;
  distanceKm?: number;
  activeTour?: TouringScheduleItem;
  lastUpdatedOn?: string;
  averageRating?: number;
  reviewCount?: number;
  favoriteCount?: number;
  rankingScore?: number;
  vipTier?: string;
  vanitySlug?: string;
  videoCallsEnabled?: boolean;
}

export interface DirectorySearchResponse {
  response: DirectoryListingItem[];
  success: boolean;
  message: string;
  meta?: {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
}

export interface LocationCity {
  city: string;
  suburbs: string[];
  latitude: number;
  longitude: number;
  isMajorHub: boolean;
}

export interface LocationProvince {
  province: string;
  cities: LocationCity[];
}

export interface AvailabilityStatus {
  userId: number;
  isAvailable: boolean;
  availableUntil?: string;
  message?: string;
  availabilityDescription?: string;
}

@Injectable({
  providedIn: 'root',
})
export class DirectoryService {
  private readonly baseUrl = `${Config.baseUrl}Directory`;

  constructor(private http: HttpClient) {}

  searchDirectory(
    filter: DirectorySearchRequest
  ): Observable<DirectorySearchResponse> {
    return this.http.post<DirectorySearchResponse>(
      `${this.baseUrl}/search`,
      filter
    );
  }

  getLocations(): Observable<ApiResponse<LocationProvince[]>> {
    return this.http.get<ApiResponse<LocationProvince[]>>(
      `${this.baseUrl}/locations`
    );
  }

  getAvailableNow(
    province?: string,
    city?: string,
    pageNumber = 1,
    pageSize = 18
  ): Observable<DirectorySearchResponse> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    if (province) params = params.set('province', province);
    if (city) params = params.set('city', city);

    return this.http.get<DirectorySearchResponse>(
      `${this.baseUrl}/available-now`,
      { params }
    );
  }

  getTopRated(options?: {
    province?: string;
    city?: string;
    verifiedOnly?: boolean;
    availableNowOnly?: boolean;
    limit?: number;
  }): Observable<DirectorySearchResponse> {
    let params = new HttpParams().set('limit', String(options?.limit ?? 12));
    if (options?.province) params = params.set('province', options.province);
    if (options?.city) params = params.set('city', options.city);
    if (options?.verifiedOnly) params = params.set('verifiedOnly', 'true');
    if (options?.availableNowOnly) params = params.set('availableNowOnly', 'true');

    return this.http.get<DirectorySearchResponse>(`${this.baseUrl}/top-rated`, {
      params,
    });
  }

  getActiveTouring(
    province?: string,
    city?: string
  ): Observable<ApiResponse<TouringScheduleItem[]>> {
    let params = new HttpParams();
    if (province) params = params.set('province', province);
    if (city) params = params.set('city', city);

    return this.http.get<ApiResponse<TouringScheduleItem[]>>(
      `${this.baseUrl}/touring`,
      { params }
    );
  }

  trackProfileEvent(
    userId: number,
    eventType: 'PROFILE_VIEW' | 'PHONE_REVEAL' | 'WHATSAPP_CLICK' | 'SMS_CLICK'
  ): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/events`, {
      userId,
      eventType,
    });
  }

  getMyAvailability(): Observable<ApiResponse<AvailabilityStatus>> {
    return this.http.get<ApiResponse<AvailabilityStatus>>(
      `${this.baseUrl}/availability/me`
    );
  }

  updateMyAvailability(payload: {
    isAvailable: boolean;
    durationHours: number;
    message?: string;
    availabilityDescription?: string;
  }): Observable<ApiResponse<AvailabilityStatus>> {
    return this.http.put<ApiResponse<AvailabilityStatus>>(
      `${this.baseUrl}/availability/me`,
      payload
    );
  }

  getMyTouringSchedules(): Observable<ApiResponse<TouringScheduleItem[]>> {
    return this.http.get<ApiResponse<TouringScheduleItem[]>>(
      `${this.baseUrl}/touring/me`
    );
  }

  createTouringSchedule(payload: {
    province: string;
    city: string;
    town?: string;
    startDate: string;
    endDate: string;
    notes?: string;
  }): Observable<ApiResponse<TouringScheduleItem>> {
    return this.http.post<ApiResponse<TouringScheduleItem>>(
      `${this.baseUrl}/touring`,
      payload
    );
  }

  deleteTouringSchedule(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/touring/${id}`);
  }

  formatInternationalSouthAfricanPhone(phone?: string): string {
    if (!phone) return '';
    const cleaned = phone.replace(/[\s\-()]/g, '');
    if (cleaned.startsWith('+27')) return cleaned.slice(1);
    if (cleaned.startsWith('27')) return cleaned;
    if (cleaned.startsWith('0')) return `27${cleaned.slice(1)}`;
    return cleaned;
  }

  buildWhatsAppUrl(phone?: string, nickName?: string): string {
    const intl = this.formatInternationalSouthAfricanPhone(phone);
    const msg = `Hi${nickName ? ' ' + nickName : ''}, I saw your profile on VelvetTouch.co.za`;
    return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
  }

  maskPhoneNumber(phone?: string): string {
    if (!phone) return 'Unavailable';
    const trimmed = phone.trim();
    if (trimmed.length <= 5) return '•••••';
    return `${trimmed.slice(0, 3)} ••• ••${trimmed.slice(-2)}`;
  }
}
