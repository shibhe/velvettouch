import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  RolePermission,
  RoleType,
  getRoleBadgeClass,
  getRoleLabel,
} from 'src/app/shared/model';
import {
  AuthService,
  NotificationItem,
  PlatformExtrasService,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-escorts-dashboard',
  templateUrl: './escorts-dashboard.component.html',
  styleUrls: ['./escorts-dashboard.component.scss'],
})
export class EscortsDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  readonly RoleType = RoleType;
  readonly RolePermission = RolePermission;
  _user: any = null;
  isLoggedIn = true;
  notifications: NotificationItem[] = [];
  @Input() isActive = false;
  @Input() set user(value: any) {
    this._user = value;
  }

  get user() {
    return this._user;
  }

  get roleLabel(): string {
    return getRoleLabel(this._user?.role);
  }

  get roleBadgeClass(): string {
    return getRoleBadgeClass(this._user?.role);
  }

  get unreadNotificationCount(): number {
    return this.notifications.filter((n) => !n.isRead).length;
  }

  constructor(
    private authService: AuthService,
    private platformExtras: PlatformExtrasService
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.platformExtras
      .getMyNotifications(false)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.notifications = res?.response || [];
        },
      });
  }

  markRead(n: NotificationItem): void {
    if (n.isRead) return;
    this.platformExtras
      .markNotificationRead(n.notificationId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        n.isRead = true;
      });
  }

  markAllRead(): void {
    this.platformExtras
      .markAllNotificationsRead()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.notifications.forEach((n) => (n.isRead = true));
      });
  }

  logout() {
    this.authService.logout();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
