import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import {
  AutoBumpScheduleConfig,
  BookingEscrowItem,
  BookingRequestItem,
  CallPricingSettings,
  ConciergeRequestItem,
  CustomClipItem,
  DirectoryService,
  DuoPartnershipItem,
  EarningsSummary,
  EliteService,
  EscortPrivacySettings,
  EscortToolsService,
  InteractiveService,
  LiveCamRoomItem,
  LocationProvince,
  LockedMediaPackItem,
  MySubscriptionStatus,
  PremiumService,
  PremiumSubscriptionService,
  ProAnalyticsData,
  ProfileBranding,
  SafetyCheckInItem,
  TourDemandCityCount,
  VelvetRewardsSummary,
  VideoCallSessionItem,
  VipEventInvitationItem,
  VirtualGiftItem,
  WishlistEntry,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-premium-hub',
  templateUrl: './premium-hub.component.html',
  styleUrls: ['./premium-hub.component.scss'],
})
export class PremiumHubComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUserId = 0;
  activeTab:
    | 'visibility'
    | 'branding'
    | 'ppv'
    | 'bookings'
    | 'earnings'
    | 'analytics'
    | 'safety'
    | 'wishlist'
    | 'invitations'
    | 'video-clips'
    | 'live-escrow' = 'bookings';

  // Phase 12 Interactive state
  callSettings: CallPricingSettings = {
    videoCallsEnabled: false,
    videoCallRatePerMin: 25,
    voiceCallRatePerMin: 15,
    vibeCheckCredits: 30,
    paidInboxCredits: 0,
    customClipCredits: 60,
  };
  motionTeaserData = '';
  callHistory: VideoCallSessionItem[] = [];
  clipRequests: CustomClipItem[] = [];
  liveRooms: LiveCamRoomItem[] = [];
  liveRoomTitle = '';
  liveRoomCity = 'Johannesburg';
  liveRoomTicket = 30;
  liveRoomTipGoal = 200;
  liveRoomFanPassFree = true;
  escrows: BookingEscrowItem[] = [];
  escrowReleasePins: { [id: number]: string } = {};
  openConcierge: ConciergeRequestItem[] = [];
  rewards: VelvetRewardsSummary | null = null;

  feedbackMessage = '';
  feedbackSuccess = true;
  busy = false;

  // Visibility: City Hero + Auto-Bump
  provinces: LocationProvince[] = [];
  heroProvince = 'Gauteng';
  heroCity = 'Johannesburg';
  heroTier = 'DIAMOND';
  heroDurationDays = 7;
  autoBump: AutoBumpScheduleConfig = {
    intervalHours: 4,
    startHourSast: 10,
    endHourSast: 23,
    isEnabled: false,
  };

  // Branding & Voice Intro
  branding: ProfileBranding = {
    userId: 0,
    nickName: '',
    cardTheme: 'STANDARD',
    vanitySlug: '',
    verifiedClientsOnly: false,
  };
  voiceUrl = '';
  voiceData = '';

  // PPV Locked Packs
  packs: LockedMediaPackItem[] = [];
  packTitle = '';
  packDesc = '';
  packPrice = 30;
  packMediaItems: string[] = [];
  packMediaUrlInput = '';

  // Bookings
  bookings: BookingRequestItem[] = [];

  // Earnings, Payouts & Virtual Gifts
  earnings: EarningsSummary | null = null;
  gifts: VirtualGiftItem[] = [];
  payoutCredits = 125;
  payoutBank = 'FNB';
  payoutHolder = '';
  payoutAccount = '';

  // Pro Analytics
  proAnalytics: ProAnalyticsData | null = null;

  // Phase 10 Escort Elite Features
  activeSafety: SafetyCheckInItem | null = null;
  safetyContactName = '';
  safetyContactPhone = '';
  safetyLocation = '';
  safetyDurationMins = 60;
  safetyPin = '';
  safetyDuressPin = '';
  confirmPinInput = '';

  privacySettings: EscortPrivacySettings = {
    blockedProvincesCsv: '',
    blockedCitiesCsv: '',
    quietHoursStartSast: null,
    quietHoursEndSast: null,
    phoneVipOnly: false,
    fanPassMonthlyCredits: null,
  };

  duoLinks: DuoPartnershipItem[] = [];
  duoPartnerId: number | null = null;
  duoHourlyRate: number | null = null;
  duoNotes = '';

  wishlist: WishlistEntry[] = [];
  wishTitle = '';
  wishCategory = 'LUXURY';
  wishTargetCredits = 150;

  tourDemand: TourDemandCityCount[] = [];
  openInvitations: VipEventInvitationItem[] = [];
  mySubscription: MySubscriptionStatus | null = null;

  constructor(
    private store: Store,
    private premiumService: PremiumService,
    private directoryService: DirectoryService,
    private eliteService: EliteService,
    private subscriptionService: PremiumSubscriptionService,
    private interactiveService: InteractiveService,
    private escortTools: EscortToolsService
  ) {
    this.store.pipe(takeUntil(this.destroy$)).subscribe((s: any) => {
      this.currentUserId = Number(s?.state?.id || 0);
    });
  }

  ngOnInit(): void {
    this.directoryService
      .getLocations()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.provinces = res?.response || [];
      });
    this.subscriptionService
      .getMySubscription()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.mySubscription = res?.response || null;
          this.loadAll();
          this.loadInteractiveData();
        },
        error: () => {
          this.loadAll();
          this.loadInteractiveData();
        },
      });
  }

  hasEntitlement(featureKey: string): boolean {
    if (!this.mySubscription?.entitlements) return false;
    return this.mySubscription.entitlements.includes(featureKey.toUpperCase());
  }

  get activeTabRequiredPlan(): { tier: string; featureName: string } | null {
    const map: Record<string, { key: string; tier: string; featureName: string }> = {
      visibility: { key: 'AUTO_BUMP', tier: 'ELITE / BLACK CARD', featureName: 'Auto-Bump Scheduler & City Hero Pinned Slots' },
      branding: { key: 'CUSTOM_THEME', tier: 'PRO', featureName: 'Custom Card Themes, Vanity URL & 15s Voice Greeting' },
      ppv: { key: 'PPV_PACKS', tier: 'ELITE', featureName: 'Pay-Per-View (PPV) Locked Media Packs' },
      analytics: { key: 'PRO_ANALYTICS', tier: 'ELITE', featureName: 'Pro SAST Demand Analytics & City Ranking' },
      safety: { key: 'SAFE_DATE_GUARDIAN', tier: 'ELITE', featureName: 'Safe-Date Guardian Timer, Geo-Blocking & Quiet Hours' },
      wishlist: { key: 'WISHLIST', tier: 'PRO / ELITE', featureName: 'Spoil-Me Wishlist & Verified Duo Companion Linking' },
      'video-clips': { key: 'VIDEO_CALLS', tier: 'PRO / ELITE', featureName: 'Paid WebRTC Video/Voice Calls, Motion Teasers & Custom Clips' },
      'live-escrow': { key: 'LIVE_CAM_ROOMS', tier: 'ELITE / BLACK CARD', featureName: 'Live VIP Cam Rooms, Escrow Releases & VIP Concierge Opt-In' },
    };
    const req = map[this.activeTab];
    if (!req || this.hasEntitlement(req.key)) return null;
    return { tier: req.tier, featureName: req.featureName };
  }

  loadAll(): void {
    if (this.hasEntitlement('AUTO_BUMP')) {
      this.premiumService
        .getMyAutoBump()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            if (res?.response) this.autoBump = res.response;
          },
          error: () => {},
        });
    }

    if (this.currentUserId > 0) {
      this.premiumService
        .getProfileBranding(this.currentUserId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((res) => {
          if (res?.response) {
            this.branding = res.response;
            this.voiceUrl = res.response.voiceIntroUrl || '';
          }
        });

      this.premiumService
        .getUserLockedPacks(this.currentUserId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((res) => {
          this.packs = res?.response || [];
        });
    }

    this.premiumService
      .getMyBookings(true)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.bookings = res?.response || [];
      });

    this.premiumService
      .getMyEarnings()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.earnings = res?.response || null;
      });

    this.premiumService
      .getMyGifts()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.gifts = res?.response || [];
      });

    if (this.hasEntitlement('PRO_ANALYTICS')) {
      this.premiumService
        .getProAnalytics()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            this.proAnalytics = res?.response || null;
          },
          error: () => {},
        });
    }

    // Phase 10 Elite loads
    this.eliteService.getActiveSafetyCheckIn().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.activeSafety = res?.response || null;
    });
    this.eliteService.getMyPrivacySettings().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (res?.response) this.privacySettings = res.response;
    });
    this.eliteService.getMyDuoLinks().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.duoLinks = res?.response || [];
    });
    if (this.currentUserId > 0) {
      this.eliteService.getPublicEliteProfile(this.currentUserId).pipe(takeUntil(this.destroy$)).subscribe((res) => {
        this.wishlist = res?.response?.wishlist || [];
      });
    }
    this.eliteService.getMyTourDemand().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.tourDemand = res?.response || [];
    });
    this.eliteService.getOpenInvitations().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.openInvitations = res?.response || [];
    });
  }

  startSafetyTimer(): void {
    if (!this.safetyContactName.trim() || !this.safetyContactPhone.trim() || this.safetyPin.length < 4) return;
    this.busy = true;
    this.eliteService.startSafetyCheckIn({
      emergencyContactName: this.safetyContactName.trim(),
      emergencyContactPhone: this.safetyContactPhone.trim(),
      locationNote: this.safetyLocation.trim() || undefined,
      durationMinutes: Number(this.safetyDurationMins),
      safePin: this.safetyPin,
      duressPin: this.safetyDuressPin.trim() || undefined,
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.busy = false;
        this.activeSafety = res?.response || null;
        this.safetyPin = '';
        this.safetyDuressPin = '';
        this.setFeedback(res?.message || 'Safe-Date Guardian active.', !!res?.success);
      },
      error: (err) => {
        this.busy = false;
        this.setFeedback(err?.error?.message || 'Could not start safety timer.', false);
      },
    });
  }

  confirmSafePin(): void {
    if (!this.activeSafety || !this.confirmPinInput.trim()) return;
    this.eliteService.confirmSafetyCheckIn(this.activeSafety.checkInId, this.confirmPinInput.trim())
      .pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => {
          this.confirmPinInput = '';
          this.activeSafety = null;
          this.setFeedback(res?.message || 'Check-in recorded.', !!res?.success);
        },
        error: (err) => {
          this.setFeedback(err?.error?.message || 'Incorrect PIN.', false);
        },
      });
  }

  savePrivacySettings(): void {
    this.busy = true;
    this.eliteService.saveMyPrivacySettings(this.privacySettings)
      .pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => {
          this.busy = false;
          this.setFeedback(res?.message || 'Privacy & Fan Pass settings saved.', !!res?.success);
        },
        error: (err) => {
          this.busy = false;
          this.setFeedback(err?.error?.message || 'Could not save privacy settings.', false);
        },
      });
  }

  sendDuoInvite(): void {
    if (!this.duoPartnerId) return;
    this.eliteService.requestDuoLink({
      partnerUserId: Number(this.duoPartnerId),
      duoHourlyRateZar: this.duoHourlyRate ? Number(this.duoHourlyRate) : null,
      notes: this.duoNotes.trim() || undefined,
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.setFeedback(res?.message || 'Duo invite sent.', !!res?.success);
        if (res?.success) {
          this.duoPartnerId = null;
          this.duoNotes = '';
          this.loadAll();
        }
      },
      error: (err) => this.setFeedback(err?.error?.message || 'Could not send Duo invite.', false),
    });
  }

  respondDuo(duoId: number, accept: boolean): void {
    this.eliteService.respondDuoLink(duoId, accept).pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.setFeedback(res?.message || 'Updated Duo link.', !!res?.success);
      this.loadAll();
    });
  }

  addWishlistItem(): void {
    if (!this.wishTitle.trim()) return;
    this.eliteService.createWishlistItem({
      title: this.wishTitle.trim(),
      category: this.wishCategory,
      creditsTarget: Number(this.wishTargetCredits),
    }).pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.setFeedback(res?.message || 'Wishlist item added.', !!res?.success);
      if (res?.success) {
        this.wishTitle = '';
        this.loadAll();
      }
    });
  }

  removeWishlistItem(id: number): void {
    this.eliteService.deleteWishlistItem(id).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.wishlist = this.wishlist.filter((w) => w.wishlistItemId !== id);
    });
  }

  vouchForClient(b: BookingRequestItem): void {
    this.eliteService.vouchClient({
      clientUserId: b.clientUserId,
      bookingId: b.bookingId,
      note: 'Respectful, punctual booking',
    }).pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.setFeedback(res?.message || `Vouched for ${b.clientNickName}!`, !!res?.success);
    });
  }

  saveClientToBook(b: BookingRequestItem): void {
    this.escortTools.upsertClientNote({
      clientAlias: b.clientNickName || `Client #${b.clientUserId}`,
      trustTag: b.clientIsVip ? 'VIP_REGULAR' : 'POLITE',
      visitCount: 1,
      privateNotes: `Booking #${b.bookingId} (${b.durationLabel} ${b.locationType})${b.notes ? ' — ' + b.notes : ''}`,
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => this.setFeedback(res?.message || `Saved ${b.clientNickName} to your private Client Book!`, !!res?.success),
      error: () => this.setFeedback('Could not save client to Client Book.', false),
    });
  }

  respondToVipInvite(inv: VipEventInvitationItem): void {
    const msg = prompt(`Send private interest to ${inv.hostNickName} for "${inv.title}":`, 'Hi! I am verified and available for this date.');
    if (!msg?.trim()) return;
    this.eliteService.respondToInvitation(inv.invitationId, msg.trim())
      .pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => this.setFeedback(res?.message || 'Interest sent!', !!res?.success),
        error: (err) => this.setFeedback(err?.error?.message || 'Could not respond.', false),
      });
  }

  get availableCities(): string[] {
    const prov = this.provinces.find((p) => p.province === this.heroProvince);
    return prov ? prov.cities.map((c) => c.city) : [];
  }

  get maxHeatmapActivity(): number {
    if (!this.proAnalytics?.sastHourlyHeatmap?.length) return 1;
    return Math.max(
      1,
      ...this.proAnalytics.sastHourlyHeatmap.map((h) => h.activityCount)
    );
  }

  bookHeroSlot(): void {
    this.busy = true;
    this.premiumService
      .bookCityHeroSlot({
        province: this.heroProvince,
        city: this.heroCity,
        badgeTier: this.heroTier,
        durationDays: Number(this.heroDurationDays),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.busy = false;
          this.setFeedback(res?.message || 'City Hero slot booked!', !!res?.success);
        },
        error: (err) => {
          this.busy = false;
          this.setFeedback(err?.error?.message || 'Could not book City Hero slot.', false);
        },
      });
  }

  saveAutoBump(): void {
    this.busy = true;
    this.premiumService
      .saveMyAutoBump(this.autoBump)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.busy = false;
          if (res?.response) this.autoBump = res.response;
          this.setFeedback(res?.message || 'Auto-Bump schedule saved.', !!res?.success);
        },
        error: (err) => {
          this.busy = false;
          this.setFeedback(err?.error?.message || 'Failed to save schedule.', false);
        },
      });
  }

  saveBranding(): void {
    this.busy = true;
    this.premiumService
      .updateMyBranding({
        cardTheme: this.branding.cardTheme || 'STANDARD',
        vanitySlug: this.branding.vanitySlug || undefined,
        verifiedClientsOnly: !!this.branding.verifiedClientsOnly,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.busy = false;
          if (res?.response) this.branding = res.response;
          this.setFeedback(res?.message || 'Branding updated.', !!res?.success);
        },
        error: (err) => {
          this.busy = false;
          this.setFeedback(err?.error?.message || 'Could not update branding.', false);
        },
      });
  }

  onVoiceFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement)?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.voiceData = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  saveVoiceIntro(): void {
    this.busy = true;
    this.premiumService
      .saveVoiceIntro({
        voiceIntroUrl: this.voiceUrl.trim() || undefined,
        voiceIntroData: this.voiceData || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.busy = false;
          if (res?.response) this.branding = res.response;
          this.setFeedback(res?.message || 'Voice greeting saved!', !!res?.success);
        },
        error: (err) => {
          this.busy = false;
          this.setFeedback(err?.error?.message || 'Could not save voice intro.', false);
        },
      });
  }

  onPackPhotoSelected(event: Event): void {
    const files = (event.target as HTMLInputElement)?.files;
    if (!files?.length) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        this.packMediaItems = [...this.packMediaItems, String(reader.result || '')];
      };
      reader.readAsDataURL(file);
    });
  }

  addPackMediaUrl(): void {
    if (!this.packMediaUrlInput.trim()) return;
    this.packMediaItems = [...this.packMediaItems, this.packMediaUrlInput.trim()];
    this.packMediaUrlInput = '';
  }

  publishPpvPack(): void {
    if (!this.packTitle.trim() || !this.packMediaItems.length) return;
    this.busy = true;
    this.premiumService
      .createLockedPack({
        title: this.packTitle.trim(),
        description: this.packDesc.trim() || undefined,
        priceCredits: Number(this.packPrice),
        previewData: this.packMediaItems[0],
        mediaItems: this.packMediaItems,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.busy = false;
          this.setFeedback(res?.message || 'PPV pack published!', !!res?.success);
          if (res?.success) {
            this.packTitle = '';
            this.packDesc = '';
            this.packMediaItems = [];
            this.loadAll();
          }
        },
        error: (err) => {
          this.busy = false;
          this.setFeedback(err?.error?.message || 'Could not publish PPV pack.', false);
        },
      });
  }

  archivePack(packId: number): void {
    this.premiumService
      .deleteLockedPack(packId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.packs = this.packs.filter((p) => p.packId !== packId);
      });
  }

  respondBooking(booking: BookingRequestItem, status: 'ACCEPTED' | 'DECLINED'): void {
    const note = prompt(`Optional note for client (${status}):`, '') || undefined;
    this.premiumService
      .respondToBooking(booking.bookingId, { status, responseNote: note })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.setFeedback(res?.message || `Booking ${status}.`, !!res?.success);
          if (res?.success && res.response) {
            booking.status = res.response.status;
            booking.advertiserResponseNote = res.response.advertiserResponseNote;
          }
        },
      });
  }

  exportBookingIcs(b: BookingRequestItem): void {
    const start = new Date(b.requestedStart);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const fmt = (d: Date) =>
      d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//VelvetTouch.co.za//Bookings//EN',
      'BEGIN:VEVENT',
      `UID:booking-${b.bookingId}@velvettouch.co.za`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:Appointment (${b.durationLabel} ${b.locationType}) - ${b.clientNickName}`,
      `DESCRIPTION:${(b.notes || 'VelvetTouch Booking').replace(/\n/g, ' ')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `velvettouch-booking-${b.bookingId}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  submitPayout(): void {
    if (!this.payoutHolder.trim() || !this.payoutAccount.trim()) return;
    this.busy = true;
    this.premiumService
      .requestPayout({
        creditsToRedeem: Number(this.payoutCredits),
        bankName: this.payoutBank,
        accountHolder: this.payoutHolder.trim(),
        accountNumber: this.payoutAccount.trim(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.busy = false;
          this.setFeedback(res?.message || 'Payout requested!', !!res?.success);
          if (res?.success) {
            this.payoutAccount = '';
            this.loadAll();
          }
        },
        error: (err) => {
          this.busy = false;
          this.setFeedback(err?.error?.message || 'Payout request failed.', false);
        },
      });
  }

  // ===================== PHASE 12: INTERACTIVE, CALLS, CLIPS, LIVE CAM & ESCROW =====================

  loadInteractiveData(): void {
    this.interactiveService.getCallSettings().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (res?.response) this.callSettings = res.response;
    });
    this.interactiveService.getCallHistory().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.callHistory = res?.response || [];
    });
    this.interactiveService.getMyClips().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.clipRequests = res?.response || [];
    });
    this.interactiveService.getActiveLiveRooms().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.liveRooms = res?.response || [];
    });
    this.interactiveService.getMyEscrows().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.escrows = res?.response || [];
    });
    this.interactiveService.getOpenConciergeRequests().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.openConcierge = res?.response || [];
    });
    this.interactiveService.getRewardsSummary().pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.rewards = res?.response || null;
    });
  }

  saveCallAndInboxSettings(): void {
    this.interactiveService.saveCallSettings(this.callSettings).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => this.setFeedback(res?.message || 'Pricing saved!', !!res?.success),
      error: (err) => this.setFeedback(err?.error?.message || 'Unable to save pricing.', false),
    });
  }

  onMotionTeaserSelected(event: Event): void {
    const file = (event.target as HTMLInputElement)?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.motionTeaserData = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  saveMotionTeaser(): void {
    this.interactiveService.saveMotionTeaser(this.motionTeaserData || undefined).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => this.setFeedback(res?.message || 'Motion teaser saved!', !!res?.success),
      error: (err) => this.setFeedback(err?.error?.message || 'Unable to save motion teaser.', false),
    });
  }

  deliverClipFile(clip: CustomClipItem, event: Event): void {
    const file = (event.target as HTMLInputElement)?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.interactiveService.deliverCustomClip(clip.clipRequestId, String(reader.result || '')).pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => {
          this.setFeedback(res?.message || 'Clip delivered!', !!res?.success);
          this.loadInteractiveData();
        },
        error: (err) => this.setFeedback(err?.error?.message || 'Delivery failed.', false),
      });
    };
    reader.readAsDataURL(file);
  }

  declineClip(clip: CustomClipItem): void {
    this.interactiveService.declineCustomClip(clip.clipRequestId).pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.setFeedback(res?.message || 'Clip declined.', !!res?.success);
      this.loadInteractiveData();
    });
  }

  startLiveCamRoom(): void {
    if (!this.liveRoomTitle.trim()) return;
    this.interactiveService.startLiveRoom({
      title: this.liveRoomTitle.trim(),
      city: this.liveRoomCity.trim(),
      ticketCredits: Number(this.liveRoomTicket),
      fanPassFree: this.liveRoomFanPassFree,
      tipGoalCredits: Number(this.liveRoomTipGoal),
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.setFeedback(res?.message || 'Live Cam Room started!', !!res?.success);
        this.liveRoomTitle = '';
        this.loadInteractiveData();
      },
      error: (err) => this.setFeedback(err?.error?.message || 'Could not start live room.', false),
    });
  }

  endLiveCamRoom(roomId: number): void {
    this.interactiveService.endLiveRoom(roomId).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.setFeedback('Live Cam Room ended.', true);
      this.loadInteractiveData();
    });
  }

  releaseEscrow(escrow: BookingEscrowItem): void {
    const pin = (this.escrowReleasePins[escrow.escrowId] || '').trim();
    if (!pin) return;
    this.interactiveService.releaseEscrow(escrow.escrowId, pin).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.setFeedback(res?.message || 'Escrow released!', !!res?.success);
        this.loadInteractiveData();
      },
      error: (err) => this.setFeedback(err?.error?.message || 'Incorrect Meetup PIN.', false),
    });
  }

  refundEscrow(escrow: BookingEscrowItem): void {
    this.interactiveService.refundEscrow(escrow.escrowId).pipe(takeUntil(this.destroy$)).subscribe((res) => {
      this.setFeedback(res?.message || 'Deposit refunded.', !!res?.success);
      this.loadInteractiveData();
    });
  }

  optInConcierge(req: ConciergeRequestItem): void {
    this.interactiveService.optInConcierge(req.conciergeId, `Available in ${req.city} — send me a private message to arrange!`).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => this.setFeedback(res?.message || 'Opt-in sent!', !!res?.success),
      error: (err) => this.setFeedback(err?.error?.message || 'Could not opt in.', false),
    });
  }

  private setFeedback(msg: string, success: boolean): void {
    this.feedbackMessage = msg;
    this.feedbackSuccess = success;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
