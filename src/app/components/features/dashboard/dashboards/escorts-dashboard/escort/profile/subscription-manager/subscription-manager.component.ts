import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  MySubscriptionStatus,
  PremiumSubscriptionPlan,
  PremiumSubscriptionService,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-subscription-manager',
  templateUrl: './subscription-manager.component.html',
})
export class SubscriptionManagerComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  plans: PremiumSubscriptionPlan[] = [];
  current: MySubscriptionStatus | null = null;
  selectedProvider = 'PAYFAST';
  autoRenewOnSubscribe = true;
  cancelReason = '';
  loading = false;
  processingTier = '';
  updatingAction = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  readonly providers = [
    { id: 'PAYFAST', label: 'PayFast (Card / Instant EFT / SnapScan)' },
    { id: 'OZOW', label: 'Ozow (Instant EFT)' },
    { id: 'CREDITS', label: 'Wallet Credits (Instant)' },
    { id: '1VOUCHER', label: '1Voucher (Prepaid)' },
    { id: 'OTT_VOUCHER', label: 'OTT Voucher' },
    { id: 'BLUVOUCHER', label: 'BluVoucher' },
  ];

  constructor(private subscriptionService: PremiumSubscriptionService) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.subscriptionService
      .getPlans()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.plans = res?.response || [];
        },
      });

    this.subscriptionService
      .getMySubscription()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.current = res?.response || null;
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  selectPlan(plan: PremiumSubscriptionPlan): void {
    this.processingTier = plan.tierCode;
    this.feedbackMessage = '';
    this.subscriptionService
      .subscribe({
        tierCode: plan.tierCode,
        paymentProvider: this.selectedProvider,
        autoRenew: this.autoRenewOnSubscribe,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.processingTier = '';
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Subscription updated.';
          if (res?.response) {
            this.current = res.response;
          }
        },
        error: (err) => {
          this.processingTier = '';
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to update subscription.';
        },
      });
  }

  toggleAutoRenew(): void {
    if (!this.current) return;
    this.updatingAction = true;
    this.feedbackMessage = '';
    this.subscriptionService
      .toggleAutoRenew(!this.current.autoRenew)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.updatingAction = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Auto-renew updated.';
          if (res?.response) {
            this.current = res.response;
          }
        },
        error: (err) => {
          this.updatingAction = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to update auto-renew.';
        },
      });
  }

  cancel(immediate: boolean): void {
    this.updatingAction = true;
    this.feedbackMessage = '';
    this.subscriptionService
      .cancelSubscription(immediate, this.cancelReason.trim() || undefined)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.updatingAction = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Subscription cancelled.';
          this.cancelReason = '';
          if (res?.response) {
            this.current = res.response;
          }
        },
        error: (err) => {
          this.updatingAction = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to cancel subscription.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
