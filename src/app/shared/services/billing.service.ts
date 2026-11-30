import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Config } from '../configs/app-config';
import { ApiResponse } from '../model';

export interface ListingPlan {
  planId: number;
  planName: string;
  planDescription: string;
  priceExclVatZar: number;
  vatZar: number;
  totalInclVatZar: number;
  durationDays: number;
  includedCredits: number;
  badgeLabel: string;
  features: string[];
}

export interface AdBoostItem {
  boostId: number;
  userId: number;
  boostType: string;
  creditsSpent: number;
  startedAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface WalletTransactionItem {
  transactionId: number;
  userId: number;
  nickName: string;
  transactionType: string;
  amountZar: number;
  vatAmountZar: number;
  creditsDelta: number;
  paymentProvider: string;
  paymentReference: string;
  hasProofOfPayment: boolean;
  status: string;
  discreetDescriptor: string;
  planId?: number;
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface WalletSummary {
  userId: number;
  creditBalance: number;
  activePlanName: string;
  subscriptionActive: boolean;
  subscriptionEndDate?: string;
  inGracePeriod: boolean;
  referralCount: number;
  totalReferralCredits: number;
  activeBoosts: AdBoostItem[];
  recentTransactions: WalletTransactionItem[];
}

export interface PaymentCheckoutResponse {
  transactionId: number;
  paymentReference: string;
  paymentProvider: string;
  amountExclVatZar: number;
  vatZar: number;
  totalInclVatZar: number;
  status: string;
  discreetDescriptor: string;
  checkoutUrl?: string;
  bankInstructions?: string;
}

export interface RevenueSummary {
  totalCompletedRevenueZar: number;
  currentMonthRevenueZar: number;
  totalVatCollectedZar: number;
  activePaidSubscriptions: number;
  pendingManualPayments: number;
  activeBoostsCount: number;
}

@Injectable({
  providedIn: 'root',
})
export class BillingService {
  private readonly baseUrl = `${Config.baseUrl}Billing`;

  constructor(private http: HttpClient) {}

  getPlans(): Observable<ApiResponse<ListingPlan[]>> {
    return this.http.get<ApiResponse<ListingPlan[]>>(`${this.baseUrl}/plans`);
  }

  getMyWallet(): Observable<ApiResponse<WalletSummary>> {
    return this.http.get<ApiResponse<WalletSummary>>(`${this.baseUrl}/wallet/me`);
  }

  initiateCheckout(payload: {
    paymentProvider: string;
    planId?: number | null;
    creditPackCredits?: number | null;
    voucherPin?: string;
    proofOfPaymentData?: string;
    promoCode?: string;
  }): Observable<ApiResponse<PaymentCheckoutResponse>> {
    return this.http.post<ApiResponse<PaymentCheckoutResponse>>(
      `${this.baseUrl}/checkout`,
      payload
    );
  }

  triggerBoost(
    boostType: 'BUMP_TO_TOP' | 'AVAILABLE_SPOTLIGHT' | 'TOURING_SPOTLIGHT'
  ): Observable<ApiResponse<AdBoostItem>> {
    return this.http.post<ApiResponse<AdBoostItem>>(`${this.baseUrl}/boost`, {
      boostType,
    });
  }

  getPendingPayments(): Observable<ApiResponse<WalletTransactionItem[]>> {
    return this.http.get<ApiResponse<WalletTransactionItem[]>>(
      `${this.baseUrl}/pending-payments`
    );
  }

  reviewManualPayment(
    transactionId: number,
    approved: boolean,
    notes?: string
  ): Observable<ApiResponse<WalletTransactionItem>> {
    return this.http.put<ApiResponse<WalletTransactionItem>>(
      `${this.baseUrl}/payments/${transactionId}/review`,
      { approved, notes }
    );
  }

  getRevenueSummary(): Observable<ApiResponse<RevenueSummary>> {
    return this.http.get<ApiResponse<RevenueSummary>>(
      `${this.baseUrl}/revenue-summary`
    );
  }
}
