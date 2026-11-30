import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import {
  BookingEscrowItem,
  ClientVouchSummary,
  ConciergeRequestItem,
  CustomClipItem,
  EarlyAccessFeed,
  EliteService,
  FanPassItem,
  InteractiveService,
  LiveCamRoomItem,
  PremiumService,
  RoleFeaturesService,
  VelvetRewardsSummary,
  VipEventInvitationItem,
  VipLoungeResponse,
  VipPrivateNoteItem,
  VipTierPlan,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-vip-lounge',
  templateUrl: './vip-lounge.component.html',
  styleUrls: ['./vip-lounge.component.scss'],
})
export class VipLoungeComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUserId = 0;
  activeTab:
    | 'galleries'
    | 'early-access'
    | 'black-book'
    | 'invitations'
    | 'live-cam'
    | 'concierge'
    | 'rewards' = 'galleries';

  // Phase 12 Interactive VIP state
  liveRooms: LiveCamRoomItem[] = [];
  conciergeRequests: ConciergeRequestItem[] = [];
  concProvince = 'Gauteng';
  concCity = 'Sandton';
  concBudgetZar: number | null = 5000;
  concTraits = '';
  concDuo = false;
  concVerifiedOnly = true;

  myClips: CustomClipItem[] = [];
  myEscrows: BookingEscrowItem[] = [];
  rewards: VelvetRewardsSummary | null = null;
  voucherCreateCredits = 50;
  voucherCreateMessage = '';
  voucherRedeemCode = '';

  lounge: VipLoungeResponse | null = null;
  vipPlans: VipTierPlan[] = [];
  earlyAccess: EarlyAccessFeed | null = null;
  blackBook: VipPrivateNoteItem[] = [];
  fanPasses: FanPassItem[] = [];
  vouchSummary: ClientVouchSummary | null = null;
  hostedInvitations: VipEventInvitationItem[] = [];

  // Create VIP Invitation form state
  invTitle = '';
  invCity = 'Cape Town';
  invDate = '';
  invBudgetZar: number | null = 15000;
  invDescription = '';
  invVerifiedOnly = true;

  selectedProvider = 'PAYFAST';
  subscribingTier = '';
  loading = false;
  togglingIncognito = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private store: Store,
    private roleFeaturesService: RoleFeaturesService,
    private premiumService: PremiumService,
    private eliteService: EliteService,
    private interactiveService: InteractiveService
  ) {
    this.store.pipe(takeUntil(this.destroy$)).subscribe((s: any) => {
      this.currentUserId = Number(s?.state?.id || 0);
    });
  }

  ngOnInit(): void {
    this.loadLounge();
    this.premiumService
      .getVipPlans()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.vipPlans = res?.response || [];
      });
    this.loadEliteVipData();
    this.loadInteractiveVipData();
  }

  loadInteractiveVipData(): void {
    this.interactiveService.getActiveLiveRooms().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.liveRooms = res?.response || [];
    });
    this.interactiveService.getMyConciergeRequests().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.conciergeRequests = res?.response || [];
    });
    this.interactiveService.getMyClips().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.myClips = res?.response || [];
    });
    this.interactiveService.getMyEscrows().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.myEscrows = res?.response || [];
    });
    this.interactiveService.getRewardsSummary().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.rewards = res?.response || null;
    });
  }

  joinLiveRoom(room: LiveCamRoomItem): void {
    this.interactiveService.joinLiveRoom(room.roomId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.feedbackSuccess = !!res?.success;
        this.feedbackMessage = res?.message || 'Joined live room!';
        this.loadInteractiveVipData();
      },
      error: (err) => {
        this.feedbackSuccess = false;
        this.feedbackMessage = err?.error?.message || 'Unable to join live room.';
      },
    });
  }

  tipLiveRoom(room: LiveCamRoomItem, credits: number): void {
    this.interactiveService.tipLiveRoom(room.roomId, credits, 'VIP Lounge tip!').pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.feedbackSuccess = !!res?.success;
        this.feedbackMessage = res?.message || `Tipped ${credits} credits!`;
        this.loadInteractiveVipData();
      },
      error: (err) => {
        this.feedbackSuccess = false;
        this.feedbackMessage = err?.error?.message || 'Unable to send tip.';
      },
    });
  }

  runConciergeMatch(): void {
    if (!this.concCity.trim()) return;
    this.interactiveService.createConciergeMatch({
      province: this.concProvince,
      city: this.concCity.trim(),
      budgetZar: this.concBudgetZar || undefined,
      preferredTraits: this.concTraits.trim() || undefined,
      duoRequested: this.concDuo,
      verifiedOnly: this.concVerifiedOnly,
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.feedbackSuccess = !!res?.success;
        this.feedbackMessage = res?.message || 'Smart Matchmaker results ready!';
        this.loadInteractiveVipData();
      },
      error: (err) => {
        this.feedbackSuccess = false;
        this.feedbackMessage = err?.error?.message || 'Unable to run Smart Matchmaker.';
      },
    });
  }

  claimCashback(): void {
    this.interactiveService.claimCashback().pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.feedbackSuccess = !!res?.success;
        this.feedbackMessage = res?.message || 'Cashback claimed!';
        if (res?.response) this.rewards = res.response;
      },
      error: (err) => {
        this.feedbackSuccess = false;
        this.feedbackMessage = err?.error?.message || 'Unable to claim cashback.';
      },
    });
  }

  mintGiftVoucher(): void {
    this.interactiveService.createGiftVoucher(this.voucherCreateCredits, this.voucherCreateMessage.trim() || undefined).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.feedbackSuccess = !!res?.success;
        this.feedbackMessage = res?.message || 'Gift voucher created!';
        this.voucherCreateMessage = '';
        this.loadInteractiveVipData();
      },
      error: (err) => {
        this.feedbackSuccess = false;
        this.feedbackMessage = err?.error?.message || 'Unable to mint gift voucher.';
      },
    });
  }

  redeemVoucher(): void {
    if (!this.voucherRedeemCode.trim()) return;
    this.interactiveService.redeemGiftVoucher(this.voucherRedeemCode.trim()).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.feedbackSuccess = !!res?.success;
        this.feedbackMessage = res?.message || 'Gift voucher redeemed!';
        this.voucherRedeemCode = '';
        this.loadInteractiveVipData();
      },
      error: (err) => {
        this.feedbackSuccess = false;
        this.feedbackMessage = err?.error?.message || 'Invalid voucher code.';
      },
    });
  }

  loadEliteVipData(): void {
    this.eliteService.getEarlyAccessFeed().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.earlyAccess = res?.response || null;
    });
    this.eliteService.getMyBlackBook().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.blackBook = res?.response || [];
    });
    this.eliteService.getMyFanPasses().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.fanPasses = res?.response || [];
    });
    this.eliteService.getMyHostedInvitations().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.hostedInvitations = res?.response || [];
    });
    if (this.currentUserId > 0) {
      this.eliteService.getClientVouchSummary(this.currentUserId).pipe(takeUntil(this.destroy$)).subscribe((res) => {
        this.vouchSummary = res?.response || null;
      });
    }
  }

  loadLounge(): void {
    this.loading = true;
    this.roleFeaturesService
      .getVipLounge()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.lounge = res?.response || null;
        },
        error: (err) => {
          this.loading = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to load VIP Lounge.';
        },
      });
  }

  subscribeTier(plan: VipTierPlan): void {
    this.subscribingTier = plan.tierCode;
    this.feedbackMessage = '';
    this.premiumService
      .subscribeVipTier({
        tierCode: plan.tierCode,
        paymentProvider: this.selectedProvider,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.subscribingTier = '';
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || `${plan.name} activated!`;
        },
        error: (err) => {
          this.subscribingTier = '';
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Could not subscribe to VIP tier.';
        },
      });
  }

  toggleIncognito(): void {
    if (!this.lounge) return;
    this.togglingIncognito = true;
    const nextVal = !this.lounge.incognitoMode;
    this.roleFeaturesService
      .setVipIncognito(nextVal)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.togglingIncognito = false;
          if (this.lounge) this.lounge.incognitoMode = nextVal;
          this.feedbackSuccess = true;
          this.feedbackMessage = res?.message || 'Incognito preference updated.';
        },
        error: () => {
          this.togglingIncognito = false;
        },
      });
  }

  deleteNote(targetUserId: number): void {
    this.eliteService.deleteBlackBookNote(targetUserId).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.blackBook = this.blackBook.filter((n) => n.targetUserId !== targetUserId);
    });
  }

  postInvitation(): void {
    if (!this.invTitle.trim() || !this.invDate || !this.invDescription.trim()) return;
    this.eliteService.createVipInvitation({
      title: this.invTitle.trim(),
      city: this.invCity.trim(),
      eventDate: new Date(this.invDate).toISOString(),
      budgetZar: this.invBudgetZar ? Number(this.invBudgetZar) : null,
      description: this.invDescription.trim(),
      verifiedOnly: this.invVerifiedOnly,
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.feedbackSuccess = !!res?.success;
        this.feedbackMessage = res?.message || 'VIP Invitation published!';
        if (res?.success) {
          this.invTitle = '';
          this.invDescription = '';
          this.loadEliteVipData();
        }
      },
      error: (err) => {
        this.feedbackSuccess = false;
        this.feedbackMessage = err?.error?.message || 'Could not publish invitation.';
      },
    });
  }

  closeInvitation(id: number): void {
    this.eliteService.closeInvitation(id).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.loadEliteVipData();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
