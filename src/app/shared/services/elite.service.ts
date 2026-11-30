import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';
import { TouringScheduleItem } from './directory.service';
import { VipLoungeProfile } from './role-features.service';

export interface SafetyCheckInItem {
  checkInId: number;
  emergencyContactName: string;
  emergencyContactPhone: string;
  locationNote?: string;
  startedAt: string;
  expectedCheckInAt: string;
  checkedInAt?: string;
  status: string;
}

export interface EscortPrivacySettings {
  blockedProvincesCsv?: string;
  blockedCitiesCsv?: string;
  quietHoursStartSast?: number | null;
  quietHoursEndSast?: number | null;
  phoneVipOnly: boolean;
  fanPassMonthlyCredits?: number | null;
}

export interface DuoPartnershipItem {
  duoId: number;
  requesterUserId: number;
  requesterNickName: string;
  partnerUserId: number;
  partnerNickName: string;
  duoHourlyRateZar?: number;
  notes?: string;
  status: string;
  createdAt: string;
}

export interface WishlistEntry {
  wishlistItemId: number;
  userId: number;
  title: string;
  description?: string;
  category: string;
  creditsTarget: number;
  creditsFunded: number;
  percentFunded: number;
  isFulfilled: boolean;
  createdAt: string;
}

export interface FanPassItem {
  fanPassId: number;
  creatorUserId: number;
  creatorNickName: string;
  monthlyCreditsCost: number;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface TourDemandCityCount {
  province: string;
  city: string;
  voteCount: number;
}

export interface ClientVouchSummary {
  clientUserId: number;
  vouchCount: number;
  isVouchedGentleman: boolean;
}

export interface VipPrivateNoteItem {
  noteId: number;
  targetUserId: number;
  targetNickName: string;
  targetCity: string;
  tags?: string;
  privateNote: string;
  updatedAt: string;
}

export interface VipInvitationResponseItem {
  responseId: number;
  escortUserId: number;
  escortNickName: string;
  escortIsVerified: boolean;
  message: string;
  status: string;
  createdAt: string;
}

export interface VipEventInvitationItem {
  invitationId: number;
  hostVipUserId: number;
  hostNickName: string;
  hostIsVouched: boolean;
  title: string;
  city: string;
  eventDate: string;
  budgetZar?: number;
  description: string;
  verifiedOnly: boolean;
  status: string;
  responseCount: number;
  responses: VipInvitationResponseItem[];
  createdAt: string;
}

export interface EarlyAccessFeed {
  newVerifiedArrivals: VipLoungeProfile[];
  freshTours: TouringScheduleItem[];
}

export interface PublicEliteProfile {
  userId: number;
  phoneAllowed: boolean;
  phoneHiddenReason?: string;
  fanPassMonthlyCredits?: number;
  viewerHasActiveFanPass: boolean;
  duoPartners: DuoPartnershipItem[];
  wishlist: WishlistEntry[];
}

@Injectable({
  providedIn: 'root',
})
export class EliteService {
  private readonly baseUrl = `${Config.baseUrl}Elite`;

  constructor(private http: HttpClient) {}

  // Safe-Date Guardian
  getActiveSafetyCheckIn(): Observable<ApiResponse<SafetyCheckInItem | null>> {
    return this.http.get<ApiResponse<SafetyCheckInItem | null>>(`${this.baseUrl}/safety/active`);
  }

  startSafetyCheckIn(payload: {
    emergencyContactName: string;
    emergencyContactPhone: string;
    locationNote?: string;
    durationMinutes: number;
    safePin: string;
    duressPin?: string;
  }): Observable<ApiResponse<SafetyCheckInItem>> {
    return this.http.post<ApiResponse<SafetyCheckInItem>>(`${this.baseUrl}/safety/start`, payload);
  }

  confirmSafetyCheckIn(checkInId: number, pin: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/safety/${checkInId}/confirm`, { pin });
  }

  // Privacy & Public Elite Profile
  getMyPrivacySettings(): Observable<ApiResponse<EscortPrivacySettings>> {
    return this.http.get<ApiResponse<EscortPrivacySettings>>(`${this.baseUrl}/privacy/me`);
  }

  saveMyPrivacySettings(payload: EscortPrivacySettings): Observable<ApiResponse<EscortPrivacySettings>> {
    return this.http.put<ApiResponse<EscortPrivacySettings>>(`${this.baseUrl}/privacy/me`, payload);
  }

  getPublicEliteProfile(profileUserId: number): Observable<ApiResponse<PublicEliteProfile>> {
    return this.http.get<ApiResponse<PublicEliteProfile>>(`${this.baseUrl}/profile/${profileUserId}`);
  }

  // Duo Partner Linking
  getMyDuoLinks(): Observable<ApiResponse<DuoPartnershipItem[]>> {
    return this.http.get<ApiResponse<DuoPartnershipItem[]>>(`${this.baseUrl}/duo/me`);
  }

  requestDuoLink(payload: {
    partnerUserId: number;
    duoHourlyRateZar?: number | null;
    notes?: string;
  }): Observable<ApiResponse<DuoPartnershipItem>> {
    return this.http.post<ApiResponse<DuoPartnershipItem>>(`${this.baseUrl}/duo`, payload);
  }

  respondDuoLink(duoId: number, accept: boolean): Observable<ApiResponse<DuoPartnershipItem>> {
    const params = new HttpParams().set('accept', String(accept));
    return this.http.put<ApiResponse<DuoPartnershipItem>>(`${this.baseUrl}/duo/${duoId}/respond`, {}, { params });
  }

  // Spoil-Me Wishlist
  createWishlistItem(payload: {
    title: string;
    description?: string;
    category: string;
    creditsTarget: number;
  }): Observable<ApiResponse<WishlistEntry>> {
    return this.http.post<ApiResponse<WishlistEntry>>(`${this.baseUrl}/wishlist`, payload);
  }

  deleteWishlistItem(wishlistItemId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/wishlist/${wishlistItemId}`);
  }

  fundWishlistItem(wishlistItemId: number, credits: number): Observable<ApiResponse<WishlistEntry>> {
    return this.http.post<ApiResponse<WishlistEntry>>(`${this.baseUrl}/wishlist/${wishlistItemId}/fund`, { credits });
  }

  // Monthly VIP Fan Pass
  subscribeFanPass(creatorUserId: number): Observable<ApiResponse<FanPassItem>> {
    return this.http.post<ApiResponse<FanPassItem>>(`${this.baseUrl}/fan-pass/${creatorUserId}/subscribe`, {});
  }

  getMyFanPasses(): Observable<ApiResponse<FanPassItem[]>> {
    return this.http.get<ApiResponse<FanPassItem[]>>(`${this.baseUrl}/fan-pass/me`);
  }

  // Tour Demand Voting
  voteTourDemand(payload: { targetUserId: number; province: string; city: string }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/tour-demand/vote`, payload);
  }

  getMyTourDemand(): Observable<ApiResponse<TourDemandCityCount[]>> {
    return this.http.get<ApiResponse<TourDemandCityCount[]>>(`${this.baseUrl}/tour-demand/me`);
  }

  // Vouched Client Reputation
  vouchClient(payload: { clientUserId: number; bookingId?: number; note?: string }): Observable<ApiResponse<ClientVouchSummary>> {
    return this.http.post<ApiResponse<ClientVouchSummary>>(`${this.baseUrl}/vouch`, payload);
  }

  getClientVouchSummary(clientUserId: number): Observable<ApiResponse<ClientVouchSummary>> {
    return this.http.get<ApiResponse<ClientVouchSummary>>(`${this.baseUrl}/vouch/${clientUserId}`);
  }

  // VIP Black Book Notes
  getMyBlackBook(): Observable<ApiResponse<VipPrivateNoteItem[]>> {
    return this.http.get<ApiResponse<VipPrivateNoteItem[]>>(`${this.baseUrl}/vip/black-book`);
  }

  upsertBlackBookNote(payload: { targetUserId: number; tags?: string; privateNote: string }): Observable<ApiResponse<VipPrivateNoteItem>> {
    return this.http.put<ApiResponse<VipPrivateNoteItem>>(`${this.baseUrl}/vip/black-book`, payload);
  }

  deleteBlackBookNote(targetUserId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/vip/black-book/${targetUserId}`);
  }

  // VIP 24h Early Access
  getEarlyAccessFeed(): Observable<ApiResponse<EarlyAccessFeed>> {
    return this.http.get<ApiResponse<EarlyAccessFeed>>(`${this.baseUrl}/vip/early-access`);
  }

  // VIP Event & Getaway Invitations
  createVipInvitation(payload: {
    title: string;
    city: string;
    eventDate: string;
    budgetZar?: number | null;
    description: string;
    verifiedOnly: boolean;
  }): Observable<ApiResponse<VipEventInvitationItem>> {
    return this.http.post<ApiResponse<VipEventInvitationItem>>(`${this.baseUrl}/vip/invitations`, payload);
  }

  getOpenInvitations(): Observable<ApiResponse<VipEventInvitationItem[]>> {
    return this.http.get<ApiResponse<VipEventInvitationItem[]>>(`${this.baseUrl}/vip/invitations/open`);
  }

  getMyHostedInvitations(): Observable<ApiResponse<VipEventInvitationItem[]>> {
    return this.http.get<ApiResponse<VipEventInvitationItem[]>>(`${this.baseUrl}/vip/invitations/mine`);
  }

  respondToInvitation(invitationId: number, message: string): Observable<ApiResponse<VipInvitationResponseItem>> {
    return this.http.post<ApiResponse<VipInvitationResponseItem>>(`${this.baseUrl}/vip/invitations/${invitationId}/respond`, { message });
  }

  closeInvitation(invitationId: number): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/vip/invitations/${invitationId}/close`, {});
  }
}
