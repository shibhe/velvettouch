import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import {
  EngagementService,
  RoleFeaturesService,
  SupportPhoneLookup,
  SupportTicketItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-support-desk',
  templateUrl: './support-desk.component.html',
  styleUrls: ['./support-desk.component.scss'],
})
export class SupportDeskComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUserId = 0;

  // Phone & Blacklist Quick Lookup
  lookupPhoneInput = '';
  lookupLoading = false;
  lookupResult: SupportPhoneLookup | null = null;
  lookupError = '';

  // Support Tickets Workbench
  tickets: SupportTicketItem[] = [];
  filterMode: 'ALL_OPEN' | 'UNASSIGNED' | 'MINE' | 'RESOLVED' = 'ALL_OPEN';
  selectedTicket: SupportTicketItem | null = null;
  resolutionNotes = '';
  loadingTickets = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  readonly saCannedResponses = [
    {
      label: 'EFT Proof Received',
      text: 'Thank you for submitting your EFT Proof of Payment. Our billing desk verifies SA bank transfers within 2–4 office hours (Mon–Sat 08:00–16:00 SAST).',
    },
    {
      label: 'Photo Verification Guide',
      text: 'To earn your Verified badge, please upload a clear selfie holding your generated VelvetTouch code in Settings -> Verification. All IDs are auto-purged under POPIA immediately after review.',
    },
    {
      label: 'Scam / Deposit Warning',
      text: 'Thank you for alerting VelvetTouch Trust & Safety. We have logged this report for urgent review and blacklist screening. Never pay upfront deposits via eWallet or 1Voucher.',
    },
    {
      label: 'POPIA Data / Takedown',
      text: 'We have processed your POPIA privacy/takedown request. You may also export or permanently delete your account anytime under Settings -> POPIA Privacy.',
    },
  ];

  constructor(
    private store: Store,
    private engagementService: EngagementService,
    private roleFeaturesService: RoleFeaturesService
  ) {
    this.store.pipe(takeUntil(this.destroy$)).subscribe((s: any) => {
      this.currentUserId = Number(s?.state?.id || 0);
    });
  }

  ngOnInit(): void {
    this.loadTickets();
  }

  get filteredTickets(): SupportTicketItem[] {
    switch (this.filterMode) {
      case 'UNASSIGNED':
        return this.tickets.filter(
          (t) => !t.assignedToUserId && t.status !== 'RESOLVED'
        );
      case 'MINE':
        return this.tickets.filter(
          (t) =>
            t.assignedToUserId === this.currentUserId && t.status !== 'RESOLVED'
        );
      case 'RESOLVED':
        return this.tickets.filter((t) => t.status === 'RESOLVED');
      default:
        return this.tickets.filter((t) => t.status !== 'RESOLVED');
    }
  }

  loadTickets(): void {
    this.loadingTickets = true;
    this.engagementService
      .getSupportTickets()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loadingTickets = false;
          this.tickets = res?.response || [];
        },
        error: () => {
          this.loadingTickets = false;
        },
      });
  }

  selectTicket(ticket: SupportTicketItem): void {
    this.selectedTicket = ticket;
    this.resolutionNotes = ticket.resolutionNotes || '';
  }

  claimTicket(ticket: SupportTicketItem): void {
    this.roleFeaturesService
      .claimSupportTicket(ticket.ticketId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Ticket claimed.';
          if (res?.success && res.response) {
            ticket.assignedToUserId = res.response.assignedToUserId;
            ticket.status = res.response.status;
          }
        },
        error: (err) => {
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Could not claim ticket.';
        },
      });
  }

  applyCanned(text: string): void {
    this.resolutionNotes = text;
  }

  updateTicketStatus(status: 'IN_PROGRESS' | 'RESOLVED'): void {
    if (!this.selectedTicket) return;
    this.engagementService
      .updateSupportTicket(
        this.selectedTicket.ticketId,
        status,
        this.resolutionNotes.trim() || undefined
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || `Ticket marked ${status}.`;
          if (res?.success) {
            this.loadTickets();
            if (this.selectedTicket) {
              this.selectedTicket.status = status;
              this.selectedTicket.resolutionNotes = this.resolutionNotes;
            }
          }
        },
      });
  }

  runPhoneLookup(): void {
    const phone = this.lookupPhoneInput.trim();
    if (!phone) return;
    this.lookupLoading = true;
    this.lookupError = '';
    this.lookupResult = null;
    this.roleFeaturesService
      .lookupPhone(phone)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.lookupLoading = false;
          if (res?.success) {
            this.lookupResult = res.response;
          } else {
            this.lookupError = res?.message || 'Lookup failed.';
          }
        },
        error: (err) => {
          this.lookupLoading = false;
          this.lookupError = err?.error?.message || 'Lookup failed.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
