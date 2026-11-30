import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { RoleType } from 'src/app/shared/model';
import {
  AdvertiserService,
  AuthService,
  BlacklistCheckResult,
  TrustSafetyService,
  UserVerificationStatus,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  readonly RoleType = RoleType;

  // Verification state
  verificationStatus: UserVerificationStatus | null = null;
  verificationType: 'PHOTO' | 'ID_AGE' = 'PHOTO';
  verificationCode = '';
  selfieData = '';
  idDocumentData = '';
  submittingVerification = false;
  verificationMessage = '';
  verificationSuccess = true;

  // Caller Safety Lookup (BR-24)
  callerPhone = '';
  checkingCaller = false;
  callerResult: BlacklistCheckResult | null = null;

  // Account Password & Visibility state
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  changingPassword = false;
  passwordMessage = '';
  passwordSuccess = true;

  isAccountPaused = false;
  pauseReason = '';
  togglingVisibility = false;

  // POPIA Privacy state
  exportingData = false;
  deletingAccount = false;
  deleteConfirmText = '';
  deletePassword = '';
  deleteReason = '';
  privacyMessage = '';
  privacySuccess = true;

  constructor(
    private trustSafetyService: TrustSafetyService,
    private authService: AuthService,
    private advertiserService: AdvertiserService
  ) {
    this.verificationCode = this.generateDailyVerificationCode();
  }

  ngOnInit(): void {
    this.loadVerificationStatus();
    this.advertiserService
      .getMyFullProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.isAccountPaused = !!res?.response?.isAccountPaused;
        },
        error: () => {},
      });
  }

  private generateDailyVerificationCode(): string {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `VT-${today}-${rand}`;
  }

  loadVerificationStatus(): void {
    this.trustSafetyService
      .getMyVerificationStatus()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.verificationStatus = res?.response || null;
        },
      });
  }

  onFileSelected(event: Event, target: 'selfie' | 'idDoc'): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (target === 'selfie') {
        this.selfieData = result;
      } else {
        this.idDocumentData = result;
      }
    };
    reader.readAsDataURL(file);
  }

  submitVerification(): void {
    if (!this.selfieData) {
      this.verificationMessage =
        'Please attach a verification selfie holding your verification code.';
      this.verificationSuccess = false;
      return;
    }

    this.submittingVerification = true;
    this.verificationMessage = '';

    this.trustSafetyService
      .submitVerification({
        verificationType: this.verificationType,
        verificationCode: this.verificationCode,
        selfieData: this.selfieData,
        idDocumentData: this.idDocumentData || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.submittingVerification = false;
          this.verificationSuccess = !!res?.success;
          this.verificationMessage =
            res?.message || 'Verification request submitted.';
          if (res?.success) {
            this.selfieData = '';
            this.idDocumentData = '';
            this.loadVerificationStatus();
          }
        },
        error: (err) => {
          this.submittingVerification = false;
          this.verificationSuccess = false;
          this.verificationMessage =
            err?.error?.message || 'Unable to submit verification.';
        },
      });
  }

  checkCallerSafety(): void {
    if (!this.callerPhone.trim()) {
      return;
    }
    this.checkingCaller = true;
    this.callerResult = null;
    this.trustSafetyService
      .checkPhoneBlacklist(this.callerPhone.trim())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.checkingCaller = false;
          this.callerResult = res?.response || { isBlacklisted: false };
        },
        error: () => {
          this.checkingCaller = false;
        },
      });
  }

  exportMyData(): void {
    this.exportingData = true;
    this.privacyMessage = '';
    this.trustSafetyService
      .exportMyData()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.exportingData = false;
          if (res?.success) {
            const blob = new Blob([JSON.stringify(res.response, null, 2)], {
              type: 'application/json',
            });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `velvettouch-popia-export-${new Date()
              .toISOString()
              .slice(0, 10)}.json`;
            a.click();
            window.URL.revokeObjectURL(url);
            this.privacySuccess = true;
            this.privacyMessage = 'Your POPIA personal data export downloaded.';
          } else {
            this.privacySuccess = false;
            this.privacyMessage = res?.message || 'Unable to export data.';
          }
        },
        error: (err) => {
          this.exportingData = false;
          this.privacySuccess = false;
          this.privacyMessage = err?.error?.message || 'Unable to export data.';
        },
      });
  }

  changePassword(): void {
    if (!this.currentPassword || this.newPassword.trim().length < 8) {
      this.passwordSuccess = false;
      this.passwordMessage =
        'Enter your current password and a new password of at least 8 characters.';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordSuccess = false;
      this.passwordMessage = 'New password and confirmation do not match.';
      return;
    }

    this.changingPassword = true;
    this.passwordMessage = '';
    this.trustSafetyService
      .changePassword(this.currentPassword, this.newPassword.trim())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.changingPassword = false;
          this.passwordSuccess = !!res?.success;
          this.passwordMessage = res?.message || 'Password updated.';
          if (res?.success) {
            this.currentPassword = '';
            this.newPassword = '';
            this.confirmPassword = '';
          }
        },
        error: (err) => {
          this.changingPassword = false;
          this.passwordSuccess = false;
          this.passwordMessage =
            err?.error?.message || 'Unable to change password.';
        },
      });
  }

  toggleAccountVisibility(): void {
    this.togglingVisibility = true;
    this.privacyMessage = '';
    const nextPaused = !this.isAccountPaused;
    this.trustSafetyService
      .setAccountVisibility(nextPaused, this.pauseReason.trim() || undefined)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.togglingVisibility = false;
          this.privacySuccess = !!res?.success;
          this.privacyMessage = res?.message || 'Profile visibility updated.';
          if (res?.success) {
            this.isAccountPaused = nextPaused;
            this.pauseReason = '';
          }
        },
        error: (err) => {
          this.togglingVisibility = false;
          this.privacySuccess = false;
          this.privacyMessage =
            err?.error?.message || 'Unable to update visibility.';
        },
      });
  }

  deleteMyAccount(): void {
    if (this.deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      this.privacySuccess = false;
      this.privacyMessage = 'Type DELETE to confirm permanent account erasure.';
      return;
    }

    this.deletingAccount = true;
    this.trustSafetyService
      .deleteMyAccountVerified({
        currentPassword: this.deletePassword || undefined,
        confirmationPhrase: this.deleteConfirmText.trim(),
        reason: this.deleteReason.trim() || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.deletingAccount = false;
          if (res?.success) {
            localStorage.removeItem('appState');
            this.authService.logout();
          } else {
            this.privacySuccess = false;
            this.privacyMessage =
              res?.message || 'Unable to delete account right now.';
          }
        },
        error: (err) => {
          this.deletingAccount = false;
          this.privacySuccess = false;
          this.privacyMessage =
            err?.error?.message || 'Unable to delete account right now.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
