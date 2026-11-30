import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';

export interface OtpResult {
  sent: boolean;
  expiresInSeconds: number;
  devOtpPreview?: string;
}

export interface VerificationRequestItem {
  verificationRequestId: number;
  userId: number;
  nickName: string;
  verificationType: 'PHOTO' | 'ID_AGE' | string;
  verificationCode?: string;
  selfieData?: string;
  hasIdDocument: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | string;
  reviewedByUserId?: number;
  reviewedAt?: string;
  rejectionReason?: string;
  submittedAt: string;
  purgedAt?: string;
}

export interface UserVerificationStatus {
  userId: number;
  isVerified: boolean;
  latestStatus: string;
  requests: VerificationRequestItem[];
}

export interface ModerationReportItem {
  reportId: number;
  reportedUserId: number;
  reportedNickName: string;
  reporterUserId?: number;
  category: string;
  description?: string;
  status: string;
  priority: string;
  reviewedByUserId?: number;
  resolutionNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface BlacklistItem {
  blacklistId: number;
  identifierType: string;
  maskedValue?: string;
  reason?: string;
  createdByUserId?: number;
  createdAt: string;
  isActive: boolean;
}

export interface BlacklistCheckResult {
  isBlacklisted: boolean;
  reason?: string;
  flaggedAt?: string;
}

export interface AuditLogItem {
  auditLogId: number;
  actorUserId?: number;
  actorRole?: string;
  action: string;
  targetEntity: string;
  targetId?: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class TrustSafetyService {
  private readonly baseUrl = Config.baseUrl;

  constructor(private http: HttpClient) {}

  // --- Auth OTP & Self-Service Password Reset ---

  requestOtp(
    phoneNumber: string,
    purpose: 'REGISTRATION' | 'PASSWORD_RESET' = 'REGISTRATION'
  ): Observable<ApiResponse<OtpResult>> {
    return this.http.post<ApiResponse<OtpResult>>(
      `${this.baseUrl}Auth/request-otp`,
      { phoneNumber, purpose }
    );
  }

  verifyOtp(
    phoneNumber: string,
    code: string,
    purpose: 'REGISTRATION' | 'PASSWORD_RESET' = 'REGISTRATION'
  ): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}Auth/verify-otp`, {
      phoneNumber,
      code,
      purpose,
    });
  }

  forgotPassword(phoneNumber: string): Observable<ApiResponse<OtpResult>> {
    return this.http.post<ApiResponse<OtpResult>>(
      `${this.baseUrl}Auth/forgot-password`,
      { phoneNumber, purpose: 'PASSWORD_RESET' }
    );
  }

  resetPassword(
    phoneNumber: string,
    otpCode: string,
    newPassword: string
  ): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}Auth/reset-password`,
      { phoneNumber, otpCode, newPassword }
    );
  }

  // --- Photo & 18+ ID Verification ---

  submitVerification(payload: {
    verificationType: 'PHOTO' | 'ID_AGE';
    verificationCode: string;
    selfieData: string;
    idDocumentData?: string;
  }): Observable<ApiResponse<VerificationRequestItem>> {
    return this.http.post<ApiResponse<VerificationRequestItem>>(
      `${this.baseUrl}Verification/submit`,
      payload
    );
  }

  getMyVerificationStatus(): Observable<ApiResponse<UserVerificationStatus>> {
    return this.http.get<ApiResponse<UserVerificationStatus>>(
      `${this.baseUrl}Verification/my-status`
    );
  }

  getVerificationQueue(
    status?: string
  ): Observable<ApiResponse<VerificationRequestItem[]>> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<ApiResponse<VerificationRequestItem[]>>(
      `${this.baseUrl}Verification/queue`,
      { params }
    );
  }

  reviewVerification(
    requestId: number,
    approved: boolean,
    rejectionReason?: string
  ): Observable<ApiResponse<VerificationRequestItem>> {
    return this.http.put<ApiResponse<VerificationRequestItem>>(
      `${this.baseUrl}Verification/${requestId}/review`,
      { approved, rejectionReason }
    );
  }

  // --- Moderation, Abuse Reports, Blacklist & Audit Logs ---

  submitReport(payload: {
    reportedUserId: number;
    category: string;
    description?: string;
  }): Observable<ApiResponse<ModerationReportItem>> {
    return this.http.post<ApiResponse<ModerationReportItem>>(
      `${this.baseUrl}Moderation/report`,
      payload
    );
  }

  getReports(status?: string): Observable<ApiResponse<ModerationReportItem[]>> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<ApiResponse<ModerationReportItem[]>>(
      `${this.baseUrl}Moderation/reports`,
      { params }
    );
  }

  resolveReport(
    reportId: number,
    payload: {
      status: 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
      resolutionNotes?: string;
      suspendReportedUser?: boolean;
      blacklistReportedPhone?: boolean;
    }
  ): Observable<ApiResponse<ModerationReportItem>> {
    return this.http.put<ApiResponse<ModerationReportItem>>(
      `${this.baseUrl}Moderation/reports/${reportId}/resolve`,
      payload
    );
  }

  getBlacklist(): Observable<ApiResponse<BlacklistItem[]>> {
    return this.http.get<ApiResponse<BlacklistItem[]>>(
      `${this.baseUrl}Moderation/blacklist`
    );
  }

  addToBlacklist(payload: {
    identifierType: 'PHONE' | 'IP' | 'IMAGE_HASH';
    value: string;
    reason?: string;
  }): Observable<ApiResponse<BlacklistItem>> {
    return this.http.post<ApiResponse<BlacklistItem>>(
      `${this.baseUrl}Moderation/blacklist`,
      payload
    );
  }

  removeFromBlacklist(blacklistId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(
      `${this.baseUrl}Moderation/blacklist/${blacklistId}`
    );
  }

  checkPhoneBlacklist(
    phoneNumber: string
  ): Observable<ApiResponse<BlacklistCheckResult>> {
    const params = new HttpParams().set('phoneNumber', phoneNumber);
    return this.http.get<ApiResponse<BlacklistCheckResult>>(
      `${this.baseUrl}Moderation/blacklist/check`,
      { params }
    );
  }

  getAuditLogs(limit = 100): Observable<ApiResponse<AuditLogItem[]>> {
    const params = new HttpParams().set('limit', limit);
    return this.http.get<ApiResponse<AuditLogItem[]>>(
      `${this.baseUrl}Moderation/audit-logs`,
      { params }
    );
  }

  // --- POPIA Privacy Self-Service ---

  exportMyData(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}Privacy/export-my-data`
    );
  }

  deleteMyAccount(): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(
      `${this.baseUrl}Privacy/delete-my-account`
    );
  }

  deleteMyAccountVerified(payload: {
    currentPassword?: string;
    confirmationPhrase: string;
    reason?: string;
  }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}Privacy/delete-my-account`,
      payload
    );
  }

  setAccountVisibility(
    isPaused: boolean,
    reason?: string
  ): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(
      `${this.baseUrl}Privacy/account-visibility`,
      { isPaused, reason }
    );
  }

  changePassword(
    currentPassword: string,
    newPassword: string
  ): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(
      `${this.baseUrl}Auth/change-password`,
      { currentPassword, newPassword }
    );
  }
}
