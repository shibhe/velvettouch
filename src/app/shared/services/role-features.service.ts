import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';
import { ProfileReviewItem, SupportTicketItem } from './engagement.service';
import { ProfileStoryItem } from './platform-extras.service';
import { AuditLogItem } from './trust-safety.service';

export interface SavedSearchItem {
  savedSearchId: number;
  label: string;
  province?: string;
  city?: string;
  keyword?: string;
  availableNowOnly: boolean;
  verifiedOnly: boolean;
  alertEnabled: boolean;
  createdAt: string;
}

export interface VipLoungeProfile {
  userId: number;
  nickName: string;
  city: string;
  province: string;
  isAvailable: boolean;
  isVerified: boolean;
  vipPrivatePhotoCount: number;
  previewImageBase64?: string;
  previewMediaUrl?: string;
}

export interface VipLoungeResponse {
  incognitoMode: boolean;
  exclusiveProfiles: VipLoungeProfile[];
  activeStories: ProfileStoryItem[];
}

export interface ProfileCompletenessCheck {
  key: string;
  label: string;
  completed: boolean;
  weight: number;
  actionRoute: string;
}

export interface ProfileCompleteness {
  scorePercent: number;
  completedCount: number;
  totalCount: number;
  items: ProfileCompletenessCheck[];
}

export interface UserBlockItem {
  blockId: number;
  blockedUserId: number;
  blockedNickName: string;
  screeningNotes?: string;
  createdAt: string;
}

export interface QuickReplyConfig {
  templates: string[];
  autoAwayMessage?: string;
}

export interface SupportPhoneLookup {
  normalizedPhone: string;
  accountFound: boolean;
  userId?: number;
  nickName?: string;
  roleName?: string;
  city?: string;
  isVerified: boolean;
  subscriptionActive: boolean;
  isBlacklisted: boolean;
  blacklistReason?: string;
  openReportCount: number;
  openTicketCount: number;
}

export interface BulkUserActionResult {
  processedCount: number;
  skippedCount: number;
  warnings: string[];
}

export interface UserTimelineEvent {
  category: string;
  title: string;
  details: string;
  status: string;
  timestamp: string;
}

export interface UserTimeline {
  userId: number;
  nickName: string;
  hasActiveSecurityStamp: boolean;
  events: UserTimelineEvent[];
}

export interface SystemSettingItem {
  settingId: number;
  settingKey: string;
  settingValue: string;
  description?: string;
  isPublic: boolean;
  updatedAt: string;
}

export interface PublicSystemConfig {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  freeTrialDays: number;
  vatPercent: number;
  otpRequiredOnRegister: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class RoleFeaturesService {
  private readonly baseUrl = `${Config.baseUrl}RoleFeatures`;

  constructor(private http: HttpClient) {}

  // --- VIEWER & VIP ---

  getMySubmittedReviews(): Observable<ApiResponse<ProfileReviewItem[]>> {
    return this.http.get<ApiResponse<ProfileReviewItem[]>>(
      `${this.baseUrl}/viewer/my-reviews`
    );
  }

  getMySavedSearches(): Observable<ApiResponse<SavedSearchItem[]>> {
    return this.http.get<ApiResponse<SavedSearchItem[]>>(
      `${this.baseUrl}/saved-searches`
    );
  }

  createSavedSearch(payload: {
    label: string;
    province?: string;
    city?: string;
    keyword?: string;
    availableNowOnly?: boolean;
    verifiedOnly?: boolean;
    alertEnabled?: boolean;
  }): Observable<ApiResponse<SavedSearchItem>> {
    return this.http.post<ApiResponse<SavedSearchItem>>(
      `${this.baseUrl}/saved-searches`,
      payload
    );
  }

  deleteSavedSearch(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(
      `${this.baseUrl}/saved-searches/${id}`
    );
  }

  getVipLounge(): Observable<ApiResponse<VipLoungeResponse>> {
    return this.http.get<ApiResponse<VipLoungeResponse>>(
      `${this.baseUrl}/vip/lounge`
    );
  }

  setVipIncognito(enabled: boolean): Observable<ApiResponse<any>> {
    const params = new HttpParams().set('enabled', String(enabled));
    return this.http.put<ApiResponse<any>>(
      `${this.baseUrl}/vip/incognito`,
      {},
      { params }
    );
  }

  upgradeViewerToVip(): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/viewer/upgrade-vip`,
      {}
    );
  }

  // --- ESCORT ---

  getProfileCompleteness(): Observable<ApiResponse<ProfileCompleteness>> {
    return this.http.get<ApiResponse<ProfileCompleteness>>(
      `${this.baseUrl}/escort/completeness`
    );
  }

  getMyBlocklist(): Observable<ApiResponse<UserBlockItem[]>> {
    return this.http.get<ApiResponse<UserBlockItem[]>>(
      `${this.baseUrl}/escort/blocklist`
    );
  }

  blockUser(
    blockedUserId: number,
    screeningNotes?: string
  ): Observable<ApiResponse<UserBlockItem>> {
    return this.http.post<ApiResponse<UserBlockItem>>(
      `${this.baseUrl}/escort/blocklist`,
      { blockedUserId, screeningNotes }
    );
  }

  unblockUser(blockedUserId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(
      `${this.baseUrl}/escort/blocklist/${blockedUserId}`
    );
  }

  getQuickReplies(): Observable<ApiResponse<QuickReplyConfig>> {
    return this.http.get<ApiResponse<QuickReplyConfig>>(
      `${this.baseUrl}/escort/quick-replies`
    );
  }

  saveQuickReplies(
    config: QuickReplyConfig
  ): Observable<ApiResponse<QuickReplyConfig>> {
    return this.http.put<ApiResponse<QuickReplyConfig>>(
      `${this.baseUrl}/escort/quick-replies`,
      config
    );
  }

  // --- SUPPORT ---

  claimSupportTicket(ticketId: number): Observable<ApiResponse<SupportTicketItem>> {
    return this.http.post<ApiResponse<SupportTicketItem>>(
      `${this.baseUrl}/support/tickets/${ticketId}/claim`,
      {}
    );
  }

  lookupPhone(phone: string): Observable<ApiResponse<SupportPhoneLookup>> {
    const params = new HttpParams().set('phone', phone);
    return this.http.get<ApiResponse<SupportPhoneLookup>>(
      `${this.baseUrl}/support/lookup`,
      { params }
    );
  }

  // --- ADMIN ---

  bulkUserAction(payload: {
    userIds: number[];
    action: 'ACTIVATE' | 'DEACTIVATE' | 'ASSIGN_ROLE';
    targetRoleId?: number | null;
  }): Observable<ApiResponse<BulkUserActionResult>> {
    return this.http.post<ApiResponse<BulkUserActionResult>>(
      `${this.baseUrl}/admin/users/bulk-action`,
      payload
    );
  }

  broadcastToRole(payload: {
    targetRole: string;
    title: string;
    message: string;
  }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/admin/broadcast`,
      payload
    );
  }

  getUserTimeline(userId: number): Observable<ApiResponse<UserTimeline>> {
    return this.http.get<ApiResponse<UserTimeline>>(
      `${this.baseUrl}/admin/users/${userId}/timeline`
    );
  }

  // --- SUPER_USER & PUBLIC CONFIG ---

  getPublicSystemConfig(): Observable<ApiResponse<PublicSystemConfig>> {
    return this.http.get<ApiResponse<PublicSystemConfig>>(
      `${this.baseUrl}/system/public-config`
    );
  }

  getAllSystemSettings(): Observable<ApiResponse<SystemSettingItem[]>> {
    return this.http.get<ApiResponse<SystemSettingItem[]>>(
      `${this.baseUrl}/system/settings`
    );
  }

  upsertSystemSetting(payload: {
    settingKey: string;
    settingValue: string;
    description?: string;
    isPublic: boolean;
  }): Observable<ApiResponse<SystemSettingItem>> {
    return this.http.put<ApiResponse<SystemSettingItem>>(
      `${this.baseUrl}/system/settings`,
      payload
    );
  }

  revokeUserSessions(userId: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}/system/revoke-session/${userId}`,
      {}
    );
  }

  getRoleAuditLogs(limit = 100): Observable<ApiResponse<AuditLogItem[]>> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<ApiResponse<AuditLogItem[]>>(
      `${this.baseUrl}/system/role-audit`,
      { params }
    );
  }
}
