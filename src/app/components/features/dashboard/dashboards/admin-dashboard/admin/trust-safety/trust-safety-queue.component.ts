import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { RolePermission, RoleType } from 'src/app/shared/model';
import {
  AuditLogItem,
  BlacklistItem,
  ModerationReportItem,
  RoleService,
  TrustSafetyService,
  VerificationRequestItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-trust-safety-queue',
  templateUrl: './trust-safety-queue.component.html',
  styleUrls: ['./trust-safety-queue.component.scss'],
})
export class TrustSafetyQueueComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  readonly RoleType = RoleType;
  readonly RolePermission = RolePermission;

  activeTab: 'verifications' | 'reports' | 'blacklist' | 'audit' =
    'verifications';

  verifications: VerificationRequestItem[] = [];
  reports: ModerationReportItem[] = [];
  blacklist: BlacklistItem[] = [];
  auditLogs: AuditLogItem[] = [];

  newBlacklistType: 'PHONE' | 'IP' | 'IMAGE_HASH' = 'PHONE';
  newBlacklistValue = '';
  newBlacklistReason = '';

  feedbackMessage = '';
  feedbackSuccess = true;
  loading = false;

  constructor(
    private trustSafetyService: TrustSafetyService,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.loadVerifications();
    this.loadReports();
    this.loadBlacklist();
    if (this.canViewAuditLogs) {
      this.loadAuditLogs();
    }
  }

  get canApproveOrBan(): boolean {
    return this.roleService.hasAnyRole([RoleType.SUPER_USER, RoleType.ADMIN]);
  }

  get canViewAuditLogs(): boolean {
    return this.roleService.hasAnyRole([RoleType.SUPER_USER, RoleType.ADMIN]);
  }

  loadVerifications(): void {
    this.loading = true;
    this.trustSafetyService
      .getVerificationQueue()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.verifications = res?.response || [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  reviewVerification(item: VerificationRequestItem, approved: boolean): void {
    let reason = '';
    if (!approved) {
      reason =
        prompt('Enter rejection reason (optional):', 'Photo did not match code') ||
        '';
    }

    this.trustSafetyService
      .reviewVerification(item.verificationRequestId, approved, reason)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.setFeedback(
            res?.message ||
              (approved ? 'Verification approved.' : 'Verification rejected.'),
            !!res?.success
          );
          this.loadVerifications();
          if (this.canViewAuditLogs) {
            this.loadAuditLogs();
          }
        },
        error: (err) => {
          this.setFeedback(
            err?.error?.message || 'Unable to review verification.',
            false
          );
        },
      });
  }

  loadReports(): void {
    this.trustSafetyService
      .getReports()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.reports = res?.response || [];
        },
      });
  }

  resolveReport(
    report: ModerationReportItem,
    status: 'RESOLVED' | 'DISMISSED',
    suspendUser = false,
    blacklistPhone = false
  ): void {
    const notes =
      prompt('Resolution notes (optional):', `${status} by moderation team`) ||
      '';

    this.trustSafetyService
      .resolveReport(report.reportId, {
        status,
        resolutionNotes: notes,
        suspendReportedUser: suspendUser,
        blacklistReportedPhone: blacklistPhone,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.setFeedback(
            res?.message || 'Report updated.',
            !!res?.success
          );
          this.loadReports();
          if (blacklistPhone) {
            this.loadBlacklist();
          }
          if (this.canViewAuditLogs) {
            this.loadAuditLogs();
          }
        },
        error: (err) => {
          this.setFeedback(
            err?.error?.message || 'Unable to resolve report.',
            false
          );
        },
      });
  }

  loadBlacklist(): void {
    this.trustSafetyService
      .getBlacklist()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.blacklist = res?.response || [];
        },
      });
  }

  addBlacklistEntry(): void {
    if (!this.newBlacklistValue.trim()) {
      return;
    }
    this.trustSafetyService
      .addToBlacklist({
        identifierType: this.newBlacklistType,
        value: this.newBlacklistValue.trim(),
        reason: this.newBlacklistReason.trim() || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.setFeedback(
            res?.message || 'Added to safety blacklist.',
            !!res?.success
          );
          if (res?.success) {
            this.newBlacklistValue = '';
            this.newBlacklistReason = '';
            this.loadBlacklist();
            if (this.canViewAuditLogs) {
              this.loadAuditLogs();
            }
          }
        },
        error: (err) => {
          this.setFeedback(
            err?.error?.message || 'Unable to add blacklist entry.',
            false
          );
        },
      });
  }

  removeBlacklistEntry(item: BlacklistItem): void {
    if (!confirm(`Deactivate blacklist entry ${item.maskedValue}?`)) {
      return;
    }
    this.trustSafetyService
      .removeFromBlacklist(item.blacklistId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.setFeedback(
            res?.message || 'Blacklist entry removed.',
            !!res?.success
          );
          this.loadBlacklist();
        },
      });
  }

  loadAuditLogs(): void {
    this.trustSafetyService
      .getAuditLogs(100)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.auditLogs = res?.response || [];
        },
      });
  }

  private setFeedback(message: string, success: boolean): void {
    this.feedbackMessage = message;
    this.feedbackSuccess = success;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
