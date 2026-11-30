import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  BillingService,
  EscortClientNoteItem,
  EscortCommandCenter,
  EscortIncomeSummary,
  EscortQuickReplyItem,
  EscortScheduleOverview,
  EscortScreeningRule,
  EscortToolsService,
  MySubscriptionStatus,
  PremiumSubscriptionService,
  PromoSpecialItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-escort-pro-suite',
  templateUrl: './escort-pro-suite.component.html',
})
export class EscortProSuiteComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  activeTab: 'schedule' | 'crm' | 'finance' | 'specials' | 'replies' = 'schedule';
  mySubscription: MySubscriptionStatus | null = null;
  commandCenter: EscortCommandCenter | null = null;
  feedbackMessage = '';
  feedbackSuccess = true;
  bumping = false;

  // Quick Replies (Phase 14)
  quickReplies: EscortQuickReplyItem[] = [];
  qrTitle = '';
  qrCategory = 'RATES';
  qrBody = '';

  // Client CRM
  clientBook: EscortClientNoteItem[] = [];
  clientAlias = '';
  clientPhoneHint = '';
  clientTrustTag = 'VIP_REGULAR';
  clientVisits = 1;
  clientNotes = '';

  // Schedule & Blackouts
  schedule: EscortScheduleOverview | null = null;
  blackoutStart = '';
  blackoutEnd = '';
  blackoutReason = '';

  // Finance & Expenses
  incomeDays = 30;
  income: EscortIncomeSummary | null = null;
  expCategory = 'TRAVEL';
  expDescription = '';
  expAmountZar = 250;

  // Promo Specials & House Rules
  specials: PromoSpecialItem[] = [];
  specTitle = '';
  specDescription = '';
  specPriceZar: number | null = null;
  specDiscountPct: number | null = 15;
  specDurationDays = 3;

  screening: EscortScreeningRule = {
    houseRulesText: '',
    question1: '',
    question2: '',
    question3: '',
    requireDepositForOutcall: false,
    requireAcknowledgement: true,
  };

  constructor(
    private escortTools: EscortToolsService,
    private billingService: BillingService,
    private subscriptionService: PremiumSubscriptionService
  ) {}

  ngOnInit(): void {
    this.subscriptionService.getMySubscription().pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.mySubscription = res?.response || null;
        this.loadAll();
      },
      error: () => this.loadAll(),
    });
  }

  hasEntitlement(featureKey: string): boolean {
    if (!this.mySubscription?.entitlements) return false;
    return this.mySubscription.entitlements.includes(featureKey.toUpperCase());
  }

  loadAll(): void {
    // FREE normal escort endpoints
    this.escortTools.getCommandCenter().pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => (this.commandCenter = res?.response || null),
      error: () => {},
    });
    this.escortTools.getSchedule().pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => (this.schedule = res?.response || null),
      error: () => {},
    });
    this.escortTools.getScreeningRules().pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        if (res?.response) this.screening = res.response;
      },
      error: () => {},
    });

    // SUBSCRIPTION-GATED premium escort endpoints
    if (this.hasEntitlement('CLIENT_CRM')) {
      this.escortTools.getClientBook().pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => (this.clientBook = res?.response || []),
        error: () => {},
      });
    }
    if (this.hasEntitlement('INCOME_LEDGER')) {
      this.loadIncome(this.incomeDays);
    }
    if (this.hasEntitlement('PROMO_SPECIALS')) {
      this.escortTools.getMySpecials().pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => (this.specials = res?.response || []),
        error: () => {},
      });
    }
    if (this.hasEntitlement('QUICK_REPLIES')) {
      this.escortTools.getQuickReplies().pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => (this.quickReplies = res?.response || []),
        error: () => {},
      });
    }
  }

  quickBump(): void {
    this.bumping = true;
    this.billingService.triggerBoost('BUMP_TO_TOP').pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.bumping = false;
        this.notify(res?.message || 'Profile bumped to top!', !!res?.success);
        this.loadAll();
      },
      error: (err) => {
        this.bumping = false;
        this.notify(err?.error?.message || 'Unable to bump profile.', false);
      },
    });
  }

  saveClient(): void {
    if (!this.clientAlias.trim()) return;
    this.escortTools
      .upsertClientNote({
        clientAlias: this.clientAlias.trim(),
        phoneHint: this.clientPhoneHint.trim() || undefined,
        trustTag: this.clientTrustTag,
        visitCount: Number(this.clientVisits) || 1,
        privateNotes: this.clientNotes.trim() || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.notify(res?.message || 'Saved client.', !!res?.success);
          if (res?.success) {
            this.clientAlias = '';
            this.clientPhoneHint = '';
            this.clientNotes = '';
            this.clientVisits = 1;
            this.loadAll();
          }
        },
        error: (err) => this.notify(err?.error?.message || 'Could not save client.', false),
      });
  }

  incrementClientVisit(c: EscortClientNoteItem): void {
    this.escortTools
      .upsertClientNote({
        clientNoteId: c.clientNoteId,
        clientAlias: c.clientAlias,
        phoneHint: c.phoneHint,
        trustTag: c.trustTag,
        visitCount: c.visitCount + 1,
        privateNotes: c.privateNotes,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadAll());
  }

  removeClient(id: number): void {
    this.escortTools.deleteClientNote(id).pipe(takeUntil(this.destroy$)).subscribe(() => this.loadAll());
  }

  saveSchedule(): void {
    if (!this.schedule) return;
    this.escortTools
      .saveWeeklySchedule(this.schedule.weeklyHours)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.notify(res?.message || 'Weekly schedule saved!', !!res?.success);
          if (res?.response) this.schedule = res.response;
        },
        error: () => this.notify('Unable to save schedule.', false),
      });
  }

  addBlackout(): void {
    if (!this.blackoutStart || !this.blackoutEnd) return;
    this.escortTools
      .addBlackoutDate(this.blackoutStart, this.blackoutEnd, this.blackoutReason.trim() || undefined)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.notify(res?.message || 'Blackout added.', !!res?.success);
          if (res?.success) {
            this.blackoutStart = '';
            this.blackoutEnd = '';
            this.blackoutReason = '';
            this.loadAll();
          }
        },
        error: (err) => this.notify(err?.error?.message || 'Invalid blackout dates.', false),
      });
  }

  removeBlackout(id: number): void {
    this.escortTools.deleteBlackoutDate(id).pipe(takeUntil(this.destroy$)).subscribe(() => this.loadAll());
  }

  loadIncome(days: number): void {
    this.incomeDays = days;
    this.escortTools.getIncomeSummary(days).pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.income = res?.response || null;
    });
  }

  addExpense(): void {
    if (!this.expDescription.trim() || !this.expAmountZar) return;
    this.escortTools
      .addExpense(this.expCategory, this.expDescription.trim(), Number(this.expAmountZar))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.notify(res?.message || 'Expense logged.', !!res?.success);
          this.expDescription = '';
          this.loadAll();
        },
        error: () => this.notify('Unable to log expense.', false),
      });
  }

  removeExpense(id: number): void {
    this.escortTools.deleteExpense(id).pipe(takeUntil(this.destroy$)).subscribe(() => this.loadAll());
  }

  exportCsv(): void {
    this.escortTools.downloadIncomeCsv(365).pipe(takeUntil(this.destroy$)).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `velvettouch-sars-income-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      this.notify('SARS-ready income & expense CSV exported.', true);
    });
  }

  createSpecial(): void {
    if (!this.specTitle.trim() || !this.specDescription.trim()) return;
    this.escortTools
      .createSpecial({
        title: this.specTitle.trim(),
        description: this.specDescription.trim(),
        specialPriceZar: this.specPriceZar ? Number(this.specPriceZar) : null,
        discountPercent: this.specDiscountPct ? Number(this.specDiscountPct) : null,
        durationDays: Number(this.specDurationDays) || 3,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.notify(res?.message || 'Special published!', !!res?.success);
          if (res?.success) {
            this.specTitle = '';
            this.specDescription = '';
            this.loadAll();
          }
        },
        error: () => this.notify('Could not publish special.', false),
      });
  }

  removeSpecial(id: number): void {
    this.escortTools.deleteSpecial(id).pipe(takeUntil(this.destroy$)).subscribe(() => this.loadAll());
  }

  saveScreening(): void {
    this.escortTools.saveScreeningRules(this.screening).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.notify(res?.message || 'House rules & screening saved!', !!res?.success);
        this.loadAll();
      },
      error: () => this.notify('Could not save house rules.', false),
    });
  }

  saveQuickReply(): void {
    if (!this.qrTitle.trim() || !this.qrBody.trim()) return;
    this.escortTools
      .createQuickReply({ title: this.qrTitle.trim(), category: this.qrCategory, body: this.qrBody.trim() })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.notify(res?.message || 'Quick reply saved!', !!res?.success);
          if (res?.success) {
            this.qrTitle = '';
            this.qrBody = '';
            this.loadAll();
          }
        },
        error: () => this.notify('Could not save quick reply.', false),
      });
  }

  removeQuickReply(id: number): void {
    this.escortTools.deleteQuickReply(id).pipe(takeUntil(this.destroy$)).subscribe(() => this.loadAll());
  }

  applyStarterTemplate(kind: 'rates' | 'screening' | 'deposit' | 'busy'): void {
    const presets: Record<string, { title: string; category: string; body: string }> = {
      rates: {
        title: 'Incall Rates & Booking Info',
        category: 'RATES',
        body: 'Hi! Thank you for reaching out. My rates are listed on my VelvetTouch profile. Please confirm your preferred duration, time (SAST), and whether you prefer Incall or Outcall.',
      },
      screening: {
        title: 'Quick Screening Check',
        category: 'SCREENING',
        body: 'For our mutual safety, please confirm your name, preferred date/time, and complete my brief screening rules on my profile before we lock in your slot.',
      },
      deposit: {
        title: 'Outcall Escrow Deposit',
        category: 'DEPOSIT',
        body: 'Outcall bookings require a protected VelvetTouch Escrow deposit before travel. You can lock it safely right on my profile and release it when we meet.',
      },
      busy: {
        title: 'Currently Unavailable',
        category: 'AVAILABILITY',
        body: 'Thanks for messaging! I am currently with a client or off-duty. Check my weekly SAST schedule on my profile and I will reply as soon as I am free.',
      },
    };
    const p = presets[kind];
    this.qrTitle = p.title;
    this.qrCategory = p.category;
    this.qrBody = p.body;
  }

  copyQuickReply(body: string): void {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(body).then(() => this.notify('Copied quick reply to clipboard!', true));
    }
  }

  private notify(msg: string, success: boolean): void {
    this.feedbackMessage = msg;
    this.feedbackSuccess = success;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
