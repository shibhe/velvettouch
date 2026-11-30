import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { RoleType } from 'src/app/shared/model';
import {
  CommonService,
  RoleFeaturesService,
  RoleService,
  UserTimeline,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss'],
})
export class UserDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  readonly RoleType = RoleType;
  userId = 0;
  user: any = null;
  roleInfo: any = null;
  timeline: UserTimeline | null = null;
  loading = false;
  feedbackMessage = '';
  feedbackSuccess = true;
  newPassword = '';
  actionBusy = false;

  constructor(
    private route: ActivatedRoute,
    private commonService: CommonService,
    private roleService: RoleService,
    private roleFeaturesService: RoleFeaturesService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = Number(params.get('id'));
      if (id > 0) {
        this.userId = id;
        this.loadDetails();
      }
    });
  }

  loadDetails(): void {
    this.loading = true;
    this.commonService
      .getUserDetails(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          this.user = res?.response || res;
        },
        error: () => {
          this.loading = false;
          this.feedbackSuccess = false;
          this.feedbackMessage = 'Could not load user profile details.';
        },
      });

    this.roleService
      .getUserRole(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.roleInfo = res?.response || res;
        },
      });

    this.roleFeaturesService
      .getUserTimeline(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.timeline = res?.response || null;
        },
      });
  }

  toggleSubscription(actionType: number): void {
    this.actionBusy = true;
    this.feedbackMessage = '';
    this.commonService
      .activateOrDeactivateUser({ userId: this.userId, actionType })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.actionBusy = false;
          this.feedbackSuccess = !!(res?.success ?? res?.status);
          this.feedbackMessage =
            res?.message ||
            (actionType === 1 ? 'Subscription activated.' : 'Subscription deactivated.');
          this.loadDetails();
        },
        error: (err) => {
          this.actionBusy = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Could not update subscription status.';
        },
      });
  }

  resetPassword(): void {
    const phone = this.user?.phoneNumber || this.user?.contactNo;
    if (!phone || !this.newPassword || this.newPassword.length < 8) {
      this.feedbackSuccess = false;
      this.feedbackMessage =
        'Provide a valid password (min 8 chars) and ensure the user has a phone number.';
      return;
    }

    this.actionBusy = true;
    this.feedbackMessage = '';
    this.commonService
      .resetUserPassword({ phoneNumber: phone, newPassword: this.newPassword })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.actionBusy = false;
          this.feedbackSuccess = !!(res?.success ?? res?.status);
          this.feedbackMessage = res?.message || 'Password reset successfully.';
          if (res?.success || res?.status) this.newPassword = '';
        },
        error: (err) => {
          this.actionBusy = false;
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Password reset failed.';
        },
      });
  }

  revokeSessions(): void {
    if (!confirm('Force-logout this user across all active JWT sessions immediately?')) {
      return;
    }
    this.actionBusy = true;
    this.roleFeaturesService
      .revokeUserSessions(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.actionBusy = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Sessions revoked.';
          this.loadDetails();
        },
        error: (err) => {
          this.actionBusy = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Could not revoke sessions.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
