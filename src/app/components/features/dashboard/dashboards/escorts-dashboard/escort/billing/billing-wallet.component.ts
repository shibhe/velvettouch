import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  BillingService,
  ListingPlan,
  PaymentCheckoutResponse,
  PlatformExtrasService,
  ValidatePromoResult,
  WalletSummary,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-billing-wallet',
  templateUrl: './billing-wallet.component.html',
  styleUrls: ['./billing-wallet.component.scss'],
})
export class BillingWalletComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  plans: ListingPlan[] = [];
  wallet: WalletSummary | null = null;
  checkoutResult: PaymentCheckoutResponse | null = null;

  selectedProvider = 'PAYFAST';
  selectedPlanId: number | null = null;
  selectedCreditPack: number | null = null;
  voucherPin = '';
  promoCode = '';
  proofOfPaymentData = '';

  readonly paymentProviders = [
    { id: 'PAYFAST', label: 'PayFast (Cards / Instant EFT / SnapScan)' },
    { id: 'OZOW', label: 'Ozow (Instant EFT)' },
    { id: '1VOUCHER', label: '1Voucher (Prepaid Retail Voucher)' },
    { id: 'OTT_VOUCHER', label: 'OTT Voucher (Prepaid Retail Voucher)' },
    { id: 'BLUVOUCHER', label: 'BluVoucher (Prepaid Retail Voucher)' },
    { id: 'MANUAL_EFT', label: 'Manual Bank EFT (Upload Proof)' },
  ];

  readonly creditPacks = [
    { credits: 20, priceZar: 100 },
    { credits: 50, priceZar: 250 },
    { credits: 100, priceZar: 500 },
  ];

  processing = false;
  feedbackMessage = '';
  feedbackSuccess = true;
  promoResult: ValidatePromoResult | null = null;
  promoFeedback = '';

  constructor(
    private billingService: BillingService,
    private platformExtras: PlatformExtrasService
  ) {}

  ngOnInit(): void {
    this.loadPlans();
    this.loadWallet();
  }

  get isVoucherProvider(): boolean {
    return ['1VOUCHER', 'OTT_VOUCHER', 'BLUVOUCHER'].includes(
      this.selectedProvider
    );
  }

  loadPlans(): void {
    this.billingService
      .getPlans()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.plans = res?.response || [];
        },
      });
  }

  loadWallet(): void {
    this.billingService
      .getMyWallet()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.wallet = res?.response || null;
        },
      });
  }

  selectPlan(plan: ListingPlan): void {
    this.selectedPlanId = plan.planId;
    this.selectedCreditPack = null;
    this.checkoutResult = null;
  }

  selectCreditPack(credits: number): void {
    this.selectedCreditPack = credits;
    this.selectedPlanId = null;
    this.checkoutResult = null;
  }

  onProofFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.proofOfPaymentData = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  validatePromo(): void {
    const code = this.promoCode.trim();
    if (!code) return;
    const plan = this.plans.find((p) => p.planId === this.selectedPlanId);
    const pack = this.creditPacks.find((c) => c.credits === this.selectedCreditPack);
    const amount = plan ? plan.totalInclVatZar : pack ? pack.priceZar : 0;

    this.promoResult = null;
    this.promoFeedback = '';
    this.platformExtras
      .validatePromoCode(code, amount)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res?.success && res.response?.valid) {
            this.promoResult = res.response;
            this.promoFeedback = `Applied ${res.response.code}: Save R ${res.response.discountAmountZar.toFixed(2)}!`;
          } else {
            this.promoFeedback = res?.message || 'Promo code is invalid or expired.';
          }
        },
        error: (err) => {
          this.promoFeedback = err?.error?.message || 'Promo code could not be validated.';
        },
      });
  }

  checkout(): void {
    if (!this.selectedPlanId && !this.selectedCreditPack) {
      this.feedbackSuccess = false;
      this.feedbackMessage = 'Please select a subscription plan or credit pack first.';
      return;
    }

    this.processing = true;
    this.feedbackMessage = '';
    this.checkoutResult = null;

    this.billingService
      .initiateCheckout({
        paymentProvider: this.selectedProvider,
        planId: this.selectedPlanId,
        creditPackCredits: this.selectedCreditPack,
        voucherPin: this.isVoucherProvider ? this.voucherPin.trim() : undefined,
        proofOfPaymentData:
          this.selectedProvider === 'MANUAL_EFT'
            ? this.proofOfPaymentData || undefined
            : undefined,
        promoCode: this.promoCode.trim() || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.processing = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Checkout initiated.';
          if (res?.success && res.response) {
            this.checkoutResult = res.response;
            this.voucherPin = '';
            this.proofOfPaymentData = '';
            this.loadWallet();
          }
        },
        error: (err) => {
          this.processing = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to process checkout.';
        },
      });
  }

  triggerBoost(
    boostType: 'BUMP_TO_TOP' | 'AVAILABLE_SPOTLIGHT' | 'TOURING_SPOTLIGHT'
  ): void {
    this.processing = true;
    this.feedbackMessage = '';
    this.billingService
      .triggerBoost(boostType)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.processing = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Boost activated.';
          if (res?.success) {
            this.loadWallet();
          }
        },
        error: (err) => {
          this.processing = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to activate boost.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
