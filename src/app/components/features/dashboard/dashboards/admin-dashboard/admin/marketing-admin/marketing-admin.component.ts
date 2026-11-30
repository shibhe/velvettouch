import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import {
  BannerAdItem,
  PlatformExtrasService,
  PromoCodeItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-marketing-admin',
  templateUrl: './marketing-admin.component.html',
  styleUrls: ['./marketing-admin.component.scss'],
})
export class MarketingAdminComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  activeTab: 'promos' | 'banners' = 'promos';

  promos: PromoCodeItem[] = [];
  banners: BannerAdItem[] = [];
  promoForm: FormGroup;
  bannerForm: FormGroup;

  loading = false;
  saving = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private fb: FormBuilder,
    private platformExtras: PlatformExtrasService
  ) {
    this.promoForm = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(40)]],
      discountType: ['PERCENT', Validators.required],
      discountValue: [20, [Validators.required, Validators.min(1)]],
      maxRedemptions: [100, [Validators.required, Validators.min(1)]],
      expiresAt: [''],
    });

    this.bannerForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(120)]],
      imageUrl: ['', [Validators.required, Validators.maxLength(500)]],
      targetUrl: ['', [Validators.required, Validators.maxLength(500)]],
      province: [''],
      city: [''],
      placement: ['SIDEBAR', Validators.required],
      endsAt: [''],
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.platformExtras
      .getPromoCodes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.promos = res?.response || [];
        },
        error: () => {
          this.loading = false;
        },
      });

    this.platformExtras
      .getAllBanners()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.banners = res?.response || [];
        },
      });
  }

  createPromo(): void {
    if (this.promoForm.invalid) return;
    this.saving = true;
    this.feedbackMessage = '';
    const v = this.promoForm.value;
    this.platformExtras
      .createPromoCode({
        code: String(v.code).trim().toUpperCase(),
        discountType: v.discountType,
        discountValue: Number(v.discountValue),
        maxRedemptions: Number(v.maxRedemptions),
        expiresAt: v.expiresAt ? new Date(v.expiresAt).toISOString() : null,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.saving = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Promo code created.';
          if (res?.success) {
            this.promoForm.reset({
              code: '',
              discountType: 'PERCENT',
              discountValue: 20,
              maxRedemptions: 100,
              expiresAt: '',
            });
            this.loadAll();
          }
        },
        error: (err) => {
          this.saving = false;
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Failed to create promo code.';
        },
      });
  }

  deactivatePromo(id: number): void {
    this.platformExtras
      .deactivatePromoCode(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadAll());
  }

  createBanner(): void {
    if (this.bannerForm.invalid) return;
    this.saving = true;
    this.feedbackMessage = '';
    const v = this.bannerForm.value;
    this.platformExtras
      .createBanner({
        title: v.title,
        imageUrl: v.imageUrl,
        targetUrl: v.targetUrl,
        province: v.province || undefined,
        city: v.city || undefined,
        placement: v.placement,
        endsAt: v.endsAt ? new Date(v.endsAt).toISOString() : undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.saving = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Banner created.';
          if (res?.success) {
            this.bannerForm.reset({ placement: 'SIDEBAR' });
            this.loadAll();
          }
        },
        error: (err) => {
          this.saving = false;
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Failed to create banner ad.';
        },
      });
  }

  deactivateBanner(id: number): void {
    this.platformExtras
      .deactivateBanner(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadAll());
  }

  ctr(banner: BannerAdItem): string {
    if (!banner.impressions) return '0.0%';
    return ((banner.clicks / banner.impressions) * 100).toFixed(1) + '%';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
