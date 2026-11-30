import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environment/environment';
import { ApiResponse } from '../model';

export interface CallPricingSettings {
  videoCallsEnabled: boolean;
  videoCallRatePerMin: number;
  voiceCallRatePerMin: number;
  vibeCheckCredits: number;
  paidInboxCredits: number;
  customClipCredits: number;
}

export interface VideoCallSessionItem {
  callSessionId: number;
  roomCode: string;
  callerUserId: number;
  callerNickName: string;
  escortUserId: number;
  escortNickName: string;
  callType: 'VIDEO' | 'VOICE' | 'VIBE_CHECK' | string;
  creditsPerMinute: number;
  status: string;
  startedAt: string;
  answeredAt?: string;
  endedAt?: string;
  billedMinutes: number;
  totalCreditsCharged: number;
  escortEarningsCredits: number;
  watermarkTag: string;
}

export interface BookingEscrowItem {
  escrowId: number;
  bookingId?: number;
  clientUserId: number;
  clientNickName: string;
  escortUserId: number;
  escortNickName: string;
  depositCredits: number;
  escortEarningsCredits: number;
  status: string;
  plainCheckInPinOnce?: string;
  disputeReason?: string;
  createdAt: string;
  settledAt?: string;
}

export interface EnhancedMessageItem {
  messageId: number;
  senderUserId: number;
  senderNickName: string;
  recipientUserId: number;
  body: string;
  attachmentType?: string;
  attachmentData?: string;
  hasLockedAttachment: boolean;
  isViewOnce: boolean;
  isConsumed: boolean;
  expiresAt?: string;
  ppvPriceCredits?: number;
  isPpvUnlocked: boolean;
  inboxCreditsCharged: number;
  createdAt: string;
}

export interface CustomClipItem {
  clipRequestId: number;
  requesterUserId: number;
  requesterNickName: string;
  escortUserId: number;
  escortNickName: string;
  clipType: 'VIDEO' | 'VOICE' | string;
  prompt: string;
  creditsEscrowed: number;
  escortEarningsCredits: number;
  status: string;
  mediaData?: string;
  dueAt: string;
  deliveredAt?: string;
  createdAt: string;
}

export interface LiveCamRoomItem {
  roomId: number;
  hostUserId: number;
  hostNickName: string;
  title: string;
  city: string;
  ticketCredits: number;
  fanPassFree: boolean;
  tipGoalCredits: number;
  tipsReceivedCredits: number;
  viewerCount: number;
  status: string;
  streamHint?: string;
  viewerHasAccess: boolean;
  startedAt: string;
}

export interface ConciergeMatchCandidate {
  userId: number;
  nickName: string;
  city: string;
  isVerified: boolean;
  isAvailable: boolean;
  matchScore: number;
}

export interface ConciergeOptInItem {
  optInId: number;
  escortUserId: number;
  escortNickName: string;
  message: string;
  createdAt: string;
}

export interface ConciergeRequestItem {
  conciergeId: number;
  vipUserId: number;
  vipNickName: string;
  province: string;
  city: string;
  budgetZar?: number;
  preferredTraits?: string;
  duoRequested: boolean;
  verifiedOnly: boolean;
  status: string;
  createdAt: string;
  matchedCandidates: ConciergeMatchCandidate[];
  optIns: ConciergeOptInItem[];
}

export interface PublicInteractiveProfile {
  userId: number;
  motionTeaserData?: string;
  motionTeaserUrl?: string;
  videoCallsEnabled: boolean;
  videoCallRatePerMin: number;
  voiceCallRatePerMin: number;
  vibeCheckCredits: number;
  customClipCredits: number;
  paidInboxCredits: number;
}

export interface GiftVoucherItem {
  voucherId: number;
  code: string;
  creditsValue: number;
  message?: string;
  isRedeemed: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface VelvetRewardsSummary {
  cashbackPoints: number;
  cashbackPercentRate: number;
  walletCreditBalance: number;
  createdVouchers: GiftVoucherItem[];
}

@Injectable({
  providedIn: 'root',
})
export class InteractiveService {
  private readonly baseUrl = `${environment.apiUrl}Interactive`;

  constructor(private http: HttpClient) {}

  // 1. WebRTC Paid Video & Voice Calls
  getCallSettings(): Observable<ApiResponse<CallPricingSettings>> {
    return this.http.get<ApiResponse<CallPricingSettings>>(`${this.baseUrl}/calls/settings`);
  }

  saveCallSettings(settings: CallPricingSettings): Observable<ApiResponse<CallPricingSettings>> {
    return this.http.put<ApiResponse<CallPricingSettings>>(`${this.baseUrl}/calls/settings`, settings);
  }

  startCall(escortUserId: number, callType: 'VIDEO' | 'VOICE' | 'VIBE_CHECK'): Observable<ApiResponse<VideoCallSessionItem>> {
    return this.http.post<ApiResponse<VideoCallSessionItem>>(`${this.baseUrl}/calls/start`, { escortUserId, callType });
  }

  respondToCall(callSessionId: number, accept: boolean): Observable<ApiResponse<VideoCallSessionItem>> {
    const params = new HttpParams().set('accept', String(accept));
    return this.http.put<ApiResponse<VideoCallSessionItem>>(`${this.baseUrl}/calls/${callSessionId}/respond`, {}, { params });
  }

  meterCallMinute(callSessionId: number): Observable<ApiResponse<VideoCallSessionItem>> {
    return this.http.post<ApiResponse<VideoCallSessionItem>>(`${this.baseUrl}/calls/${callSessionId}/tick`, {});
  }

  endCall(callSessionId: number): Observable<ApiResponse<VideoCallSessionItem>> {
    return this.http.post<ApiResponse<VideoCallSessionItem>>(`${this.baseUrl}/calls/${callSessionId}/end`, {});
  }

  sendSignal(callSessionId: number, signalType: string, payloadJson: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/calls/${callSessionId}/signal`, { signalType, payloadJson });
  }

  getCallHistory(): Observable<ApiResponse<VideoCallSessionItem[]>> {
    return this.http.get<ApiResponse<VideoCallSessionItem[]>>(`${this.baseUrl}/calls/history`);
  }

  // 2. Escrow Booking Deposits
  lockEscrow(escortUserId: number, depositCredits: number, bookingId?: number): Observable<ApiResponse<BookingEscrowItem>> {
    return this.http.post<ApiResponse<BookingEscrowItem>>(`${this.baseUrl}/escrow/lock`, { escortUserId, depositCredits, bookingId });
  }

  releaseEscrow(escrowId: number, checkInPin: string): Observable<ApiResponse<BookingEscrowItem>> {
    return this.http.post<ApiResponse<BookingEscrowItem>>(`${this.baseUrl}/escrow/${escrowId}/release`, { checkInPin });
  }

  refundEscrow(escrowId: number): Observable<ApiResponse<BookingEscrowItem>> {
    return this.http.post<ApiResponse<BookingEscrowItem>>(`${this.baseUrl}/escrow/${escrowId}/refund`, {});
  }

  disputeEscrow(escrowId: number, reason: string): Observable<ApiResponse<BookingEscrowItem>> {
    return this.http.post<ApiResponse<BookingEscrowItem>>(`${this.baseUrl}/escrow/${escrowId}/dispute`, { reason });
  }

  getMyEscrows(): Observable<ApiResponse<BookingEscrowItem[]>> {
    return this.http.get<ApiResponse<BookingEscrowItem[]>>(`${this.baseUrl}/escrow/me`);
  }

  // 3. Paid Inbox, View-Once & PPV Chat Media
  sendEnhancedMessage(payload: {
    recipientUserId: number;
    body: string;
    attachmentData?: string;
    attachmentType?: string;
    isViewOnce?: boolean;
    expiresInHours?: number;
    ppvPriceCredits?: number;
  }): Observable<ApiResponse<EnhancedMessageItem>> {
    return this.http.post<ApiResponse<EnhancedMessageItem>>(`${this.baseUrl}/chat/send`, payload);
  }

  openViewOnce(messageId: number): Observable<ApiResponse<EnhancedMessageItem>> {
    return this.http.post<ApiResponse<EnhancedMessageItem>>(`${this.baseUrl}/chat/${messageId}/view-once`, {});
  }

  unlockChatPpv(messageId: number): Observable<ApiResponse<EnhancedMessageItem>> {
    return this.http.post<ApiResponse<EnhancedMessageItem>>(`${this.baseUrl}/chat/${messageId}/unlock`, {});
  }

  getEnhancedThread(otherUserId: number): Observable<ApiResponse<EnhancedMessageItem[]>> {
    return this.http.get<ApiResponse<EnhancedMessageItem[]>>(`${this.baseUrl}/chat/thread/${otherUserId}`);
  }

  // 4. Custom Bespoke Clips
  requestCustomClip(escortUserId: number, clipType: 'VIDEO' | 'VOICE', prompt: string): Observable<ApiResponse<CustomClipItem>> {
    return this.http.post<ApiResponse<CustomClipItem>>(`${this.baseUrl}/clips/request`, { escortUserId, clipType, prompt });
  }

  deliverCustomClip(clipRequestId: number, mediaData: string): Observable<ApiResponse<CustomClipItem>> {
    return this.http.post<ApiResponse<CustomClipItem>>(`${this.baseUrl}/clips/${clipRequestId}/deliver`, { mediaData });
  }

  declineCustomClip(clipRequestId: number): Observable<ApiResponse<CustomClipItem>> {
    return this.http.post<ApiResponse<CustomClipItem>>(`${this.baseUrl}/clips/${clipRequestId}/decline`, {});
  }

  getMyClips(): Observable<ApiResponse<CustomClipItem[]>> {
    return this.http.get<ApiResponse<CustomClipItem[]>>(`${this.baseUrl}/clips/me`);
  }

  // 5. Live VIP Cam Rooms
  startLiveRoom(payload: {
    title: string;
    city: string;
    ticketCredits: number;
    fanPassFree: boolean;
    tipGoalCredits: number;
    streamHint?: string;
  }): Observable<ApiResponse<LiveCamRoomItem>> {
    return this.http.post<ApiResponse<LiveCamRoomItem>>(`${this.baseUrl}/live-rooms/start`, payload);
  }

  getActiveLiveRooms(): Observable<ApiResponse<LiveCamRoomItem[]>> {
    return this.http.get<ApiResponse<LiveCamRoomItem[]>>(`${this.baseUrl}/live-rooms`);
  }

  joinLiveRoom(roomId: number): Observable<ApiResponse<LiveCamRoomItem>> {
    return this.http.post<ApiResponse<LiveCamRoomItem>>(`${this.baseUrl}/live-rooms/${roomId}/join`, {});
  }

  tipLiveRoom(roomId: number, credits: number, message?: string): Observable<ApiResponse<LiveCamRoomItem>> {
    return this.http.post<ApiResponse<LiveCamRoomItem>>(`${this.baseUrl}/live-rooms/${roomId}/tip`, { credits, message });
  }

  endLiveRoom(roomId: number): Observable<ApiResponse<LiveCamRoomItem>> {
    return this.http.post<ApiResponse<LiveCamRoomItem>>(`${this.baseUrl}/live-rooms/${roomId}/end`, {});
  }

  // 6. VIP Concierge & Smart Matchmaker
  createConciergeMatch(payload: {
    province: string;
    city: string;
    budgetZar?: number;
    preferredTraits?: string;
    duoRequested: boolean;
    verifiedOnly: boolean;
  }): Observable<ApiResponse<ConciergeRequestItem>> {
    return this.http.post<ApiResponse<ConciergeRequestItem>>(`${this.baseUrl}/concierge/match`, payload);
  }

  optInConcierge(conciergeId: number, message: string): Observable<ApiResponse<ConciergeOptInItem>> {
    return this.http.post<ApiResponse<ConciergeOptInItem>>(`${this.baseUrl}/concierge/${conciergeId}/opt-in`, { message });
  }

  getMyConciergeRequests(): Observable<ApiResponse<ConciergeRequestItem[]>> {
    return this.http.get<ApiResponse<ConciergeRequestItem[]>>(`${this.baseUrl}/concierge/me`);
  }

  getOpenConciergeRequests(): Observable<ApiResponse<ConciergeRequestItem[]>> {
    return this.http.get<ApiResponse<ConciergeRequestItem[]>>(`${this.baseUrl}/concierge/open`);
  }

  // 7. Motion Profile Teasers
  getPublicInteractiveProfile(profileUserId: number): Observable<ApiResponse<PublicInteractiveProfile>> {
    return this.http.get<ApiResponse<PublicInteractiveProfile>>(`${this.baseUrl}/motion-teaser/${profileUserId}`);
  }

  saveMotionTeaser(motionTeaserData?: string, motionTeaserUrl?: string): Observable<ApiResponse<PublicInteractiveProfile>> {
    return this.http.put<ApiResponse<PublicInteractiveProfile>>(`${this.baseUrl}/motion-teaser`, { motionTeaserData, motionTeaserUrl });
  }

  // 8. Velvet Rewards Cashback & Discreet Gift Vouchers
  getRewardsSummary(): Observable<ApiResponse<VelvetRewardsSummary>> {
    return this.http.get<ApiResponse<VelvetRewardsSummary>>(`${this.baseUrl}/rewards/me`);
  }

  claimCashback(): Observable<ApiResponse<VelvetRewardsSummary>> {
    return this.http.post<ApiResponse<VelvetRewardsSummary>>(`${this.baseUrl}/rewards/claim-cashback`, {});
  }

  createGiftVoucher(creditsValue: number, message?: string): Observable<ApiResponse<GiftVoucherItem>> {
    return this.http.post<ApiResponse<GiftVoucherItem>>(`${this.baseUrl}/rewards/vouchers/create`, { creditsValue, message });
  }

  redeemGiftVoucher(code: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/rewards/vouchers/redeem`, { code });
  }
}
