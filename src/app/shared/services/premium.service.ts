import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';

export interface CityHeroSlotItem {
  slotId: number;
  userId: number;
  nickName: string;
  province: string;
  city: string;
  badgeTier: 'DIAMOND' | 'PLATINUM' | string;
  cardTheme?: string;
  vanitySlug?: string;
  pictureBase64?: string;
  isAvailable: boolean;
  isVerified: boolean;
  startsAt: string;
  endsAt: string;
}

export interface AutoBumpScheduleConfig {
  intervalHours: number;
  startHourSast: number;
  endHourSast: number;
  isEnabled: boolean;
  lastRunAt?: string;
  nextRunAt?: string;
}

export interface ProfileBranding {
  userId: number;
  nickName: string;
  cardTheme?: string;
  vanitySlug?: string;
  voiceIntroUrl?: string;
  voiceIntroData?: string;
  verifiedClientsOnly: boolean;
  vipTier?: string;
}

export interface LockedMediaPackItem {
  packId: number;
  userId: number;
  title: string;
  description?: string;
  priceCredits: number;
  previewData?: string;
  itemCount: number;
  unlockCount: number;
  isUnlocked: boolean;
  unlockedMediaItems: string[];
  createdAt: string;
}

export interface BookingRequestItem {
  bookingId: number;
  advertiserUserId: number;
  advertiserNickName: string;
  clientUserId: number;
  clientNickName: string;
  clientIsVip: boolean;
  requestedStart: string;
  durationLabel: string;
  locationType: string;
  quotedZar?: number;
  notes?: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'RESCHEDULED' | string;
  advertiserResponseNote?: string;
  createdAt: string;
}

export interface VipTierPlan {
  tierCode: 'SILVER' | 'GOLD' | 'BLACK_CARD' | string;
  name: string;
  priceInclVatZar: number;
  monthlyBonusCredits: number;
  ppvDiscountPercent: number;
  perks: string[];
}

export interface VirtualGiftItem {
  giftId: number;
  senderUserId: number;
  senderNickName: string;
  recipientUserId: number;
  recipientNickName: string;
  giftType: 'ROSE' | 'CHAMPAGNE' | 'HEELS' | 'DIAMOND' | string;
  creditsCost: number;
  advertiserEarningsCredits: number;
  message?: string;
  createdAt: string;
}

export interface PayoutRequestItem {
  payoutId: number;
  userId: number;
  nickName: string;
  creditsRedeemed: number;
  amountZar: number;
  bankName: string;
  accountHolder: string;
  accountNumberMasked: string;
  status: string;
  adminNotes?: string;
  createdAt: string;
  processedAt?: string;
}

export interface EarningsSummary {
  totalEarnedCredits: number;
  pendingPayoutCredits: number;
  paidOutCredits: number;
  availableForPayoutCredits: number;
  zarPerCredit: number;
  availableForPayoutZar: number;
  minPayoutZar: number;
  commissionPercent: number;
  payoutHistory: PayoutRequestItem[];
}

export interface ProAnalyticsData {
  city: string;
  rankPercentile: number;
  profileViews30d: number;
  phoneReveals30d: number;
  whatsAppClicks30d: number;
  bookingRequests30d: number;
  ppvUnlocks30d: number;
  giftsReceived30d: number;
  sastHourlyHeatmap: Array<{ hourSast: number; activityCount: number }>;
  recommendations: string[];
}

@Injectable({
  providedIn: 'root',
})
export class PremiumService {
  private readonly baseUrl = `${Config.baseUrl}Premium`;

  constructor(private http: HttpClient) {}

  // Visibility & Branding
  getActiveHeroSlots(
    province?: string,
    city?: string
  ): Observable<ApiResponse<CityHeroSlotItem[]>> {
    let params = new HttpParams();
    if (province) params = params.set('province', province);
    if (city) params = params.set('city', city);
    return this.http.get<ApiResponse<CityHeroSlotItem[]>>(
      `${this.baseUrl}/hero-slots`,
      { params }
    );
  }

  bookCityHeroSlot(payload: {
    province: string;
    city: string;
    badgeTier: string;
    durationDays: number;
  }): Observable<ApiResponse<CityHeroSlotItem>> {
    return this.http.post<ApiResponse<CityHeroSlotItem>>(
      `${this.baseUrl}/hero-slots`,
      payload
    );
  }

  getMyAutoBump(): Observable<ApiResponse<AutoBumpScheduleConfig>> {
    return this.http.get<ApiResponse<AutoBumpScheduleConfig>>(
      `${this.baseUrl}/auto-bump/me`
    );
  }

  saveMyAutoBump(
    config: AutoBumpScheduleConfig
  ): Observable<ApiResponse<AutoBumpScheduleConfig>> {
    return this.http.put<ApiResponse<AutoBumpScheduleConfig>>(
      `${this.baseUrl}/auto-bump/me`,
      config
    );
  }

  getProfileBranding(userId: number): Observable<ApiResponse<ProfileBranding>> {
    return this.http.get<ApiResponse<ProfileBranding>>(
      `${this.baseUrl}/branding/${userId}`
    );
  }

  getProfileBySlug(slug: string): Observable<ApiResponse<ProfileBranding>> {
    return this.http.get<ApiResponse<ProfileBranding>>(
      `${this.baseUrl}/profile-by-slug/${encodeURIComponent(slug)}`
    );
  }

  updateMyBranding(payload: {
    cardTheme?: string;
    vanitySlug?: string;
    verifiedClientsOnly: boolean;
  }): Observable<ApiResponse<ProfileBranding>> {
    return this.http.put<ApiResponse<ProfileBranding>>(
      `${this.baseUrl}/branding/me`,
      payload
    );
  }

  // PPV Media & Voice Greeting
  getUserLockedPacks(
    profileUserId: number
  ): Observable<ApiResponse<LockedMediaPackItem[]>> {
    return this.http.get<ApiResponse<LockedMediaPackItem[]>>(
      `${this.baseUrl}/ppv/user/${profileUserId}`
    );
  }

  createLockedPack(payload: {
    title: string;
    description?: string;
    priceCredits: number;
    previewData?: string;
    mediaItems: string[];
  }): Observable<ApiResponse<LockedMediaPackItem>> {
    return this.http.post<ApiResponse<LockedMediaPackItem>>(
      `${this.baseUrl}/ppv/packs`,
      payload
    );
  }

  deleteLockedPack(packId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(
      `${this.baseUrl}/ppv/packs/${packId}`
    );
  }

  unlockMediaPack(
    packId: number
  ): Observable<ApiResponse<LockedMediaPackItem>> {
    return this.http.post<ApiResponse<LockedMediaPackItem>>(
      `${this.baseUrl}/ppv/packs/${packId}/unlock`,
      {}
    );
  }

  saveVoiceIntro(payload: {
    voiceIntroUrl?: string;
    voiceIntroData?: string;
  }): Observable<ApiResponse<ProfileBranding>> {
    return this.http.put<ApiResponse<ProfileBranding>>(
      `${this.baseUrl}/voice-intro/me`,
      payload
    );
  }

  // Bookings
  createBooking(payload: {
    advertiserUserId: number;
    requestedStart: string;
    durationLabel: string;
    locationType: string;
    quotedZar?: number | null;
    notes?: string;
  }): Observable<ApiResponse<BookingRequestItem>> {
    return this.http.post<ApiResponse<BookingRequestItem>>(
      `${this.baseUrl}/bookings`,
      payload
    );
  }

  getMyBookings(
    asAdvertiser = true
  ): Observable<ApiResponse<BookingRequestItem[]>> {
    const params = new HttpParams().set('asAdvertiser', String(asAdvertiser));
    return this.http.get<ApiResponse<BookingRequestItem[]>>(
      `${this.baseUrl}/bookings/me`,
      { params }
    );
  }

  respondToBooking(
    bookingId: number,
    payload: { status: string; responseNote?: string; proposedStart?: string }
  ): Observable<ApiResponse<BookingRequestItem>> {
    return this.http.put<ApiResponse<BookingRequestItem>>(
      `${this.baseUrl}/bookings/${bookingId}/respond`,
      payload
    );
  }

  // Paid VIP Tiers & Virtual Gifting
  getVipPlans(): Observable<ApiResponse<VipTierPlan[]>> {
    return this.http.get<ApiResponse<VipTierPlan[]>>(
      `${this.baseUrl}/vip-plans`
    );
  }

  subscribeVipTier(payload: {
    tierCode: string;
    paymentProvider: string;
    voucherPin?: string;
    promoCode?: string;
  }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/vip-subscribe`,
      payload
    );
  }

  sendGift(payload: {
    recipientUserId: number;
    giftType: string;
    message?: string;
  }): Observable<ApiResponse<VirtualGiftItem>> {
    return this.http.post<ApiResponse<VirtualGiftItem>>(
      `${this.baseUrl}/gifts/send`,
      payload
    );
  }

  getMyGifts(): Observable<ApiResponse<VirtualGiftItem[]>> {
    return this.http.get<ApiResponse<VirtualGiftItem[]>>(
      `${this.baseUrl}/gifts/me`
    );
  }

  // Earnings & Payouts
  getMyEarnings(): Observable<ApiResponse<EarningsSummary>> {
    return this.http.get<ApiResponse<EarningsSummary>>(
      `${this.baseUrl}/earnings/me`
    );
  }

  requestPayout(payload: {
    creditsToRedeem: number;
    bankName: string;
    accountHolder: string;
    accountNumber: string;
  }): Observable<ApiResponse<PayoutRequestItem>> {
    return this.http.post<ApiResponse<PayoutRequestItem>>(
      `${this.baseUrl}/payouts/request`,
      payload
    );
  }

  getAllPayouts(status?: string): Observable<ApiResponse<PayoutRequestItem[]>> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<PayoutRequestItem[]>>(
      `${this.baseUrl}/admin/payouts`,
      { params }
    );
  }

  reviewPayout(
    payoutId: number,
    status: 'APPROVED' | 'PAID' | 'REJECTED',
    adminNotes?: string
  ): Observable<ApiResponse<PayoutRequestItem>> {
    return this.http.put<ApiResponse<PayoutRequestItem>>(
      `${this.baseUrl}/admin/payouts/${payoutId}/review`,
      { status, adminNotes }
    );
  }

  // Pro Analytics
  getProAnalytics(): Observable<ApiResponse<ProAnalyticsData>> {
    return this.http.get<ApiResponse<ProAnalyticsData>>(
      `${this.baseUrl}/analytics/pro`
    );
  }

  // Agency Shared Credit Pool & Roster Leaderboard
  getAgencyLeaderboard(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}/agency/leaderboard`
    );
  }

  boostAgencyMember(memberId: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/agency/boost-member/${memberId}`,
      {}
    );
  }
}
