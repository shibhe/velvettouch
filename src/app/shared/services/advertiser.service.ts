import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';

export interface UserRateItem {
  rateId?: number;
  durationLabel: string;
  incallPrice?: number | null;
  outcallPrice?: number | null;
  currency: string;
  notes?: string;
  sortOrder?: number;
}

export interface FullProfile {
  userId: number;
  nickName: string;
  phoneNumber: string;
  age: number;
  genderId?: number;
  aboutMe: string;
  canTravel: boolean;
  isAvailable: boolean;
  isVerified: boolean;
  isAccountPaused?: boolean;
  vipTier?: string;
  primaryPhotoBase64?: string | null;
  primaryPhotoUrl?: string | null;
  dateCreated?: string | null;
  updatedOn?: string | null;
  province: string;
  city: string;
  town: string;
  streetName: string;
  postalCode: string;
  latitude?: number | null;
  longitude?: number | null;
  hair: string;
  eyes: string;
  bust: string;
  hoursAvailable: string;
  services: string[];
  rates: UserRateItem[];
}

export interface GalleryMediaItem {
  galleryId: number;
  userId: number;
  imageName: string;
  imageBase64?: string;
  mediaUrl?: string;
  isProfilePicture: boolean;
  isVipPrivate: boolean;
  sortOrder: number;
  moderationStatus: string;
  uploadDate?: string;
}

export interface AgencyMemberItem {
  agencyMemberId: number;
  agencyId: number;
  memberUserId?: number;
  displayName: string;
  age: number;
  genderId?: number;
  aboutMe?: string;
  canTravel: boolean;
  isAvailable: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface AgencyProfileItem {
  agencyId: number;
  ownerUserId: number;
  agencyName: string;
  description?: string;
  logoUrl?: string;
  contactPhone?: string;
  province?: string;
  city?: string;
  operatingHours?: string;
  isActive: boolean;
  members: AgencyMemberItem[];
}

export interface AdvertiserAnalytics {
  days: number;
  profileViews: number;
  phoneReveals: number;
  whatsAppClicks: number;
  smsClicks: number;
  leadConversionRatePercent: number;
  dailyBreakdown: Array<{
    date: string;
    views: number;
    phoneReveals: number;
    whatsAppClicks: number;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class AdvertiserService {
  private readonly baseUrl = `${Config.baseUrl}Advertiser`;

  constructor(private http: HttpClient) {}

  getMyFullProfile(): Observable<ApiResponse<FullProfile>> {
    return this.http.get<ApiResponse<FullProfile>>(`${this.baseUrl}/profile/me`);
  }

  updateMyFullProfile(payload: Partial<FullProfile>): Observable<ApiResponse<FullProfile>> {
    return this.http.put<ApiResponse<FullProfile>>(`${this.baseUrl}/profile/me`, payload);
  }

  getUserRates(userId: number): Observable<ApiResponse<UserRateItem[]>> {
    return this.http.get<ApiResponse<UserRateItem[]>>(`${this.baseUrl}/rates/${userId}`);
  }

  saveMyRates(rates: UserRateItem[]): Observable<ApiResponse<UserRateItem[]>> {
    return this.http.put<ApiResponse<UserRateItem[]>>(`${this.baseUrl}/rates/me`, { rates });
  }

  getUserGallery(userId: number): Observable<ApiResponse<GalleryMediaItem[]>> {
    return this.http.get<ApiResponse<GalleryMediaItem[]>>(`${this.baseUrl}/gallery/${userId}`);
  }

  uploadGalleryMedia(payload: {
    imageName: string;
    base64Image?: string;
    mediaUrl?: string;
    isProfilePicture?: boolean;
    isVipPrivate?: boolean;
  }): Observable<ApiResponse<GalleryMediaItem>> {
    return this.http.post<ApiResponse<GalleryMediaItem>>(`${this.baseUrl}/gallery/upload`, payload);
  }

  setPrimaryPhoto(galleryId: number): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/gallery/${galleryId}/set-primary`, {});
  }

  setVipPrivate(galleryId: number, isVipPrivate: boolean): Observable<ApiResponse<any>> {
    const params = new HttpParams().set('isVipPrivate', String(isVipPrivate));
    return this.http.put<ApiResponse<any>>(
      `${this.baseUrl}/gallery/${galleryId}/vip-private`,
      {},
      { params }
    );
  }

  reorderGallery(orderedGalleryIds: number[]): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/gallery/reorder`, {
      orderedGalleryIds,
    });
  }

  deleteGalleryMedia(galleryId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/gallery/${galleryId}`);
  }

  getMyAgency(): Observable<ApiResponse<AgencyProfileItem>> {
    return this.http.get<ApiResponse<AgencyProfileItem>>(`${this.baseUrl}/agency/me`);
  }

  getPublicAgencies(
    province?: string,
    city?: string
  ): Observable<ApiResponse<AgencyProfileItem[]>> {
    let params = new HttpParams();
    if (province) params = params.set('province', province);
    if (city) params = params.set('city', city);
    return this.http.get<ApiResponse<AgencyProfileItem[]>>(
      `${this.baseUrl}/agencies`,
      { params }
    );
  }

  upsertMyAgency(payload: {
    agencyName: string;
    description?: string;
    logoUrl?: string;
    contactPhone?: string;
    province?: string;
    city?: string;
    operatingHours?: string;
  }): Observable<ApiResponse<AgencyProfileItem>> {
    return this.http.put<ApiResponse<AgencyProfileItem>>(`${this.baseUrl}/agency/me`, payload);
  }

  addAgencyMember(payload: {
    displayName: string;
    age: number;
    genderId?: number | null;
    aboutMe?: string;
    canTravel?: boolean;
  }): Observable<ApiResponse<AgencyMemberItem>> {
    return this.http.post<ApiResponse<AgencyMemberItem>>(
      `${this.baseUrl}/agency/members`,
      payload
    );
  }

  toggleAgencyMemberAvailability(
    memberId: number,
    isAvailable: boolean
  ): Observable<ApiResponse<AgencyMemberItem>> {
    const params = new HttpParams().set('isAvailable', String(isAvailable));
    return this.http.put<ApiResponse<AgencyMemberItem>>(
      `${this.baseUrl}/agency/members/${memberId}/availability`,
      {},
      { params }
    );
  }

  deleteAgencyMember(memberId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/agency/members/${memberId}`);
  }

  getMyAnalytics(days = 30): Observable<ApiResponse<AdvertiserAnalytics>> {
    const params = new HttpParams().set('days', String(days));
    return this.http.get<ApiResponse<AdvertiserAnalytics>>(
      `${this.baseUrl}/analytics/me`,
      { params }
    );
  }
}
