import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environment/environment';
import { ApiResponse } from '../model';

export interface ProfileChecklistItem {
  key: string;
  label: string;
  completed: boolean;
  actionHint: string;
}

export interface EscortCommandCenter {
  pendingBookings: number;
  pendingClipOrders: number;
  heldEscrowCount: number;
  heldEscrowCredits: number;
  activeSpecialsCount: number;
  regularClientsCount: number;
  hasActiveSafetyTimer: boolean;
  videoCallsEnabled: boolean;
  monthGrossEarningsZar: number;
  monthExpensesZar: number;
  monthNetProfitZar: number;
  walletCreditBalance: number;
  profileStrengthPercent: number;
  profileChecklist: ProfileChecklistItem[];
}

export interface EscortQuickReplyItem {
  quickReplyId: number;
  title: string;
  category: string;
  body: string;
  createdAt: string;
}

export interface EscortClientNoteItem {
  clientNoteId: number;
  clientAlias: string;
  phoneHint?: string;
  trustTag: string;
  visitCount: number;
  lastVisitDate?: string;
  privateNotes?: string;
  updatedAt: string;
}

export interface WeeklyScheduleDay {
  dayOfWeek: number;
  dayName: string;
  isWorking: boolean;
  startTimeSast?: string;
  endTimeSast?: string;
  note?: string;
}

export interface BlackoutDateItem {
  blackoutId: number;
  startDate: string;
  endDate: string;
  reason?: string;
}

export interface EscortScheduleOverview {
  escortUserId: number;
  weeklyHours: WeeklyScheduleDay[];
  blackoutDates: BlackoutDateItem[];
}

export interface EscortExpenseItem {
  expenseId: number;
  category: string;
  description: string;
  amountZar: number;
  expenseDate: string;
}

export interface IncomeCategoryBreakdown {
  source: string;
  credits: number;
  amountZar: number;
}

export interface EscortIncomeSummary {
  days: number;
  totalEarnedCredits: number;
  grossIncomeZar: number;
  totalExpensesZar: number;
  netProfitZar: number;
  incomeBySource: IncomeCategoryBreakdown[];
  expenses: EscortExpenseItem[];
}

export interface PromoSpecialItem {
  specialId: number;
  escortUserId: number;
  title: string;
  description: string;
  specialPriceZar?: number | null;
  discountPercent?: number | null;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface EscortScreeningRule {
  houseRulesText?: string;
  question1?: string;
  question2?: string;
  question3?: string;
  requireDepositForOutcall: boolean;
  requireAcknowledgement: boolean;
}

export interface PublicEscortExtras {
  escortUserId: number;
  activeSpecials: PromoSpecialItem[];
  schedule: EscortScheduleOverview;
  screeningRules?: EscortScreeningRule | null;
}

@Injectable({
  providedIn: 'root',
})
export class EscortToolsService {
  private readonly baseUrl = `${environment.apiUrl}EscortTools`;

  constructor(private http: HttpClient) {}

  getCommandCenter(): Observable<ApiResponse<EscortCommandCenter>> {
    return this.http.get<ApiResponse<EscortCommandCenter>>(`${this.baseUrl}/command-center`);
  }

  getClientBook(): Observable<ApiResponse<EscortClientNoteItem[]>> {
    return this.http.get<ApiResponse<EscortClientNoteItem[]>>(`${this.baseUrl}/client-book`);
  }

  upsertClientNote(payload: {
    clientNoteId?: number;
    clientAlias: string;
    phoneHint?: string;
    trustTag: string;
    visitCount: number;
    privateNotes?: string;
  }): Observable<ApiResponse<EscortClientNoteItem>> {
    return this.http.post<ApiResponse<EscortClientNoteItem>>(`${this.baseUrl}/client-book`, payload);
  }

  deleteClientNote(clientNoteId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/client-book/${clientNoteId}`);
  }

  getSchedule(): Observable<ApiResponse<EscortScheduleOverview>> {
    return this.http.get<ApiResponse<EscortScheduleOverview>>(`${this.baseUrl}/schedule`);
  }

  saveWeeklySchedule(days: WeeklyScheduleDay[]): Observable<ApiResponse<EscortScheduleOverview>> {
    return this.http.put<ApiResponse<EscortScheduleOverview>>(`${this.baseUrl}/schedule`, days);
  }

  addBlackoutDate(startDate: string, endDate: string, reason?: string): Observable<ApiResponse<BlackoutDateItem>> {
    return this.http.post<ApiResponse<BlackoutDateItem>>(`${this.baseUrl}/blackouts`, { startDate, endDate, reason });
  }

  deleteBlackoutDate(blackoutId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/blackouts/${blackoutId}`);
  }

  getIncomeSummary(days = 30): Observable<ApiResponse<EscortIncomeSummary>> {
    const params = new HttpParams().set('days', String(days));
    return this.http.get<ApiResponse<EscortIncomeSummary>>(`${this.baseUrl}/income`, { params });
  }

  addExpense(category: string, description: string, amountZar: number, expenseDate?: string): Observable<ApiResponse<EscortExpenseItem>> {
    return this.http.post<ApiResponse<EscortExpenseItem>>(`${this.baseUrl}/expenses`, {
      category,
      description,
      amountZar,
      expenseDate,
    });
  }

  deleteExpense(expenseId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/expenses/${expenseId}`);
  }

  downloadIncomeCsv(days = 365): Observable<Blob> {
    const params = new HttpParams().set('days', String(days));
    return this.http.get(`${this.baseUrl}/income/csv`, { params, responseType: 'blob' });
  }

  getMySpecials(): Observable<ApiResponse<PromoSpecialItem[]>> {
    return this.http.get<ApiResponse<PromoSpecialItem[]>>(`${this.baseUrl}/specials`);
  }

  createSpecial(payload: {
    title: string;
    description: string;
    specialPriceZar?: number | null;
    discountPercent?: number | null;
    durationDays: number;
  }): Observable<ApiResponse<PromoSpecialItem>> {
    return this.http.post<ApiResponse<PromoSpecialItem>>(`${this.baseUrl}/specials`, payload);
  }

  deleteSpecial(specialId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/specials/${specialId}`);
  }

  getScreeningRules(): Observable<ApiResponse<EscortScreeningRule>> {
    return this.http.get<ApiResponse<EscortScreeningRule>>(`${this.baseUrl}/screening-rules`);
  }

  saveScreeningRules(rules: EscortScreeningRule): Observable<ApiResponse<EscortScreeningRule>> {
    return this.http.put<ApiResponse<EscortScreeningRule>>(`${this.baseUrl}/screening-rules`, rules);
  }

  getPublicExtras(escortUserId: number): Observable<ApiResponse<PublicEscortExtras>> {
    return this.http.get<ApiResponse<PublicEscortExtras>>(`${this.baseUrl}/public/${escortUserId}`);
  }

  getQuickReplies(): Observable<ApiResponse<EscortQuickReplyItem[]>> {
    return this.http.get<ApiResponse<EscortQuickReplyItem[]>>(`${this.baseUrl}/quick-replies`);
  }

  createQuickReply(payload: { title: string; category: string; body: string }): Observable<ApiResponse<EscortQuickReplyItem>> {
    return this.http.post<ApiResponse<EscortQuickReplyItem>>(`${this.baseUrl}/quick-replies`, payload);
  }

  deleteQuickReply(quickReplyId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/quick-replies/${quickReplyId}`);
  }
}
