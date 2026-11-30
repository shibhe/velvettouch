import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  BillingService,
  PayoutRequestItem,
  PremiumService,
  RevenueSummary,
  WalletTransactionItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-billing-admin',
  templateUrl: './billing-admin.component.html',
  styleUrls: ['./billing-admin.component.scss'],
})
export class BillingAdminComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  summary: RevenueSummary | null = null;
  pendingPayments: WalletTransactionItem[] = [];
  payoutRequests: PayoutRequestItem[] = [];
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private billingService: BillingService,
    private premiumService: PremiumService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.billingService
      .getRevenueSummary()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.summary = res?.response || null;
        },
      });

    this.billingService
      .getPendingPayments()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.pendingPayments = res?.response || [];
        },
      });

    this.premiumService
      .getAllPayouts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.payoutRequests = res?.response || [];
        },
      });
  }

  review(tx: WalletTransactionItem, approved: boolean): void {
    const notes =
      prompt(
        approved ? 'Approval note (optional):' : 'Rejection reason:',
        approved ? 'EFT/Voucher verified' : 'Invalid proof of payment'
      ) || '';

    this.billingService
      .reviewManualPayment(tx.transactionId, approved, notes)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage =
            res?.message || (approved ? 'Payment approved.' : 'Payment rejected.');
          this.loadAll();
        },
        error: (err) => {
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to review payment.';
        },
      });
  }

  reviewPayout(
    payout: PayoutRequestItem,
    status: 'APPROVED' | 'PAID' | 'REJECTED'
  ): void {
    const notes =
      prompt(`Admin note for marking payout #${payout.payoutId} as ${status}:`, '') ||
      undefined;

    this.premiumService
      .reviewPayout(payout.payoutId, status, notes)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || `Payout marked ${status}.`;
          this.loadAll();
        },
        error: (err) => {
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to update payout.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
