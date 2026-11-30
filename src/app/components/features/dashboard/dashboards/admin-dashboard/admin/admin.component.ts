import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { RolePermission, RoleType } from 'src/app/shared/model';
import {
  EngagementService,
  ExecutiveDashboardKpis,
  ProfileReviewItem,
  SupportTicketItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss'],
})
export class AdminComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  readonly RoleType = RoleType;
  readonly RolePermission = RolePermission;

  data = {
    phoneNumber: '',
    nickName: '',
    isActive: '',
  };

  kpis: ExecutiveDashboardKpis | null = null;
  pendingReviews: ProfileReviewItem[] = [];
  supportTickets: SupportTicketItem[] = [];
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private _store: Store,
    private engagementService: EngagementService
  ) {
    this._store.pipe(takeUntil(this.destroy$)).subscribe((store: any) => {
      this.data = {
        nickName: store.state.nickName,
        phoneNumber: store.state.phoneNumber,
        isActive: store.state.isActive,
      };
    });
  }

  ngOnInit(): void {
    this.loadOperationsData();
  }

  loadOperationsData(): void {
    this.engagementService
      .getExecutiveKpis()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.kpis = res?.response || null;
        },
      });

    this.engagementService
      .getReviewsForModeration()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.pendingReviews = (res?.response || []).filter(
            (r) => r.status === 'PENDING' || r.status === 'DISPUTED'
          );
        },
      });

    this.engagementService
      .getSupportTickets()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.supportTickets = res?.response || [];
        },
      });
  }

  moderateReview(rev: ProfileReviewItem, status: 'APPROVED' | 'REJECTED'): void {
    this.engagementService
      .moderateReview(rev.reviewId, status)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || `Review ${status}.`;
          this.loadOperationsData();
        },
      });
  }

  resolveTicket(
    ticket: SupportTicketItem,
    status: 'IN_PROGRESS' | 'RESOLVED'
  ): void {
    const notes =
      status === 'RESOLVED'
        ? prompt('Resolution notes:', 'Resolved by VelvetTouch Support') || ''
        : 'Assigned and in progress';

    this.engagementService
      .updateSupportTicket(ticket.ticketId, status, notes)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || `Ticket marked ${status}.`;
          this.loadOperationsData();
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
