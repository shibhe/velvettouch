import { HttpClient } from '@angular/common/http';
import { Injectable, Optional } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from 'src/environment/environment';
import { setSubscriptionSnapshot } from '../configs/store';
import { ApiResponse } from '../model';

export interface PremiumSubscriptionPlan {
  tierCode: string;
  name: string;
  tagline: string;
  priceExclVatZar: number;
  vatZar: number;
  priceInclVatZar: number;
  creditsPrice: number;
  durationDays: number;
  monthlyBonusCredits: number;
  discountPercent: number;
  maxGalleryPhotos: number;
  isPopular: boolean;
  entitlements: string[];
  featureHighlights: string[];
}

export interface SubscriptionHistoryItem {
  subscriptionId: number;
  tierCode: string;
  planName: string;
  startDate?: string;
  endDate?: string;
  active: boolean;
  autoRenew: boolean;
  cancelledAt?: string;
}

export interface MySubscriptionStatus {
  userId: number;
  tierCode: string;
  planName: string;
  status: string;
  startedAt?: string;
  expiresAt?: string;
  daysRemaining: number;
  autoRenew: boolean;
  monthlyBonusCredits: number;
  discountPercent: number;
  maxGalleryPhotos: number;
  walletCreditBalance: number;
  entitlements: string[];
  history: SubscriptionHistoryItem[];
}

export interface SubscribePremiumPlanRequest {
  tierCode: string;
  paymentProvider: string;
  autoRenew?: boolean;
  promoCode?: string;
}

export interface FeatureEntitlementCheck {
  featureKey: string;
  hasAccess: boolean;
  currentTier: string;
  requiredTier: string;
  upgradeMessage: string;
}

@Injectable({
  providedIn: 'root',
})
export class PremiumSubscriptionService {
  private readonly baseUrl = environment.apiUrl;
  private subscriptionSubject = new BehaviorSubject<MySubscriptionStatus | null>(null);
  public readonly currentSubscription$ = this.subscriptionSubject.asObservable();
  private upgradePromptSubject = new BehaviorSubject<FeatureEntitlementCheck | null>(null);
  public readonly upgradePrompt$ = this.upgradePromptSubject.asObservable();

  constructor(private http: HttpClient, @Optional() private store?: Store) {}

  private syncStore(status: MySubscriptionStatus): void {
    this.subscriptionSubject.next(status);
    if (this.store) {
      this.store.dispatch(
        setSubscriptionSnapshot({
          subscriptionTier: status.tierCode || 'FREE',
          entitlements: status.entitlements || [],
          walletCreditBalance: status.walletCreditBalance || 0,
          maxGalleryPhotos: status.maxGalleryPhotos || 4,
        })
      );
    }
  }

  emitUpgradePrompt(prompt: FeatureEntitlementCheck): void {
    this.upgradePromptSubject.next(prompt);
  }

  dismissUpgradePrompt(): void {
    this.upgradePromptSubject.next(null);
  }

  getPlans(): Observable<ApiResponse<PremiumSubscriptionPlan[]>> {
    return this.http.get<ApiResponse<PremiumSubscriptionPlan[]>>(
      `${this.baseUrl}Subscriptions/plans`
    );
  }

  getMySubscription(): Observable<ApiResponse<MySubscriptionStatus>> {
    return this.http
      .get<ApiResponse<MySubscriptionStatus>>(`${this.baseUrl}Subscriptions/me`)
      .pipe(
        tap((res) => {
          if (res?.success && res.response) {
            this.syncStore(res.response);
          }
        })
      );
  }

  subscribe(
    request: SubscribePremiumPlanRequest
  ): Observable<ApiResponse<MySubscriptionStatus>> {
    return this.http
      .post<ApiResponse<MySubscriptionStatus>>(
        `${this.baseUrl}Subscriptions/subscribe`,
        request
      )
      .pipe(
        tap((res) => {
          if (res?.success && res.response) {
            this.syncStore(res.response);
          }
        })
      );
  }

  toggleAutoRenew(
    autoRenew: boolean
  ): Observable<ApiResponse<MySubscriptionStatus>> {
    return this.http
      .put<ApiResponse<MySubscriptionStatus>>(
        `${this.baseUrl}Subscriptions/auto-renew`,
        { autoRenew }
      )
      .pipe(
        tap((res) => {
          if (res?.success && res.response) {
            this.syncStore(res.response);
          }
        })
      );
  }

  cancelSubscription(
    immediateDowngrade = false,
    reason?: string
  ): Observable<ApiResponse<MySubscriptionStatus>> {
    return this.http
      .post<ApiResponse<MySubscriptionStatus>>(
        `${this.baseUrl}Subscriptions/cancel`,
        { immediateDowngrade, reason }
      )
      .pipe(
        tap((res) => {
          if (res?.success && res.response) {
            this.syncStore(res.response);
          }
        })
      );
  }

  checkEntitlement(
    featureKey: string
  ): Observable<ApiResponse<FeatureEntitlementCheck>> {
    return this.http.get<ApiResponse<FeatureEntitlementCheck>>(
      `${this.baseUrl}Subscriptions/entitlement/${encodeURIComponent(featureKey)}`
    );
  }

  hasEntitlement(featureKey: string): boolean {
    const current = this.subscriptionSubject.value;
    if (!current) return false;
    return current.entitlements.includes(featureKey.toUpperCase());
  }
}
