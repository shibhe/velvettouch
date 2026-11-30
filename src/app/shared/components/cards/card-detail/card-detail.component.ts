import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { images } from 'src/app/shared/model';
import {
  AdvertiserService,
  CommonService,
  DirectoryService,
  EliteService,
  EngagementService,
  EscortToolsService,
  InteractiveService,
  LockedMediaPackItem,
  PlatformExtrasService,
  PremiumService,
  ProfileBranding,
  PublicEliteProfile,
  PublicEscortExtras,
  PublicInteractiveProfile,
  TrustSafetyService,
  UserRateItem,
  UserReviewSummary,
  VideoCallSessionItem,
  WishlistEntry,
} from 'src/app/shared/services';
import { RolePermission } from 'src/app/shared/model';

@Component({
  selector: 'oln-card-detail',
  templateUrl: './card-detail.component.html',
  styleUrls: ['./card-detail.component.scss'],
})
export class CardDetailComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  image = images;
  title = '';
  reviewForm: FormGroup;
  stars = Array(5).fill(0);
  rating = 0;
  loader = true;
  starrs = Array(5).fill(0);
  customerRating = 0;
  data: any;
  rates: UserRateItem[] = [];
  reviewSummary: UserReviewSummary | null = null;
  isFavorited = false;
  favoriteFeedback = '';
  reviewFeedback = '';
  reviewSuccess = true;
  submittingReview = false;
  imgSrc: any;
  message = '';
  phoneRevealed = false;
  showReportForm = false;
  reportForm: FormGroup;
  reportSubmitting = false;
  reportFeedback = '';
  reportSuccess = true;
  showInquiryForm = false;
  inquiryForm: FormGroup;
  inquirySubmitting = false;
  inquiryFeedback = '';
  inquirySuccess = true;
  // Phase 9 Premium profile features
  branding: ProfileBranding | null = null;
  lockedPacks: LockedMediaPackItem[] = [];
  ppvFeedback = '';
  giftMessage = '';
  giftFeedback = '';
  giftSuccess = true;
  sendingGift = false;
  showBookingForm = false;
  bookingForm: FormGroup;
  bookingSubmitting = false;
  bookingFeedback = '';
  bookingSuccess = true;
  readonly RolePermission = RolePermission;
  readonly giftCatalog = [
    { type: 'ROSE', label: 'Rose', credits: 10, icon: 'bi-flower1' },
    { type: 'CHAMPAGNE', label: 'Champagne', credits: 25, icon: 'bi-cup-straw' },
    { type: 'HEELS', label: 'Designer Heels', credits: 50, icon: 'bi-stars' },
    { type: 'DIAMOND', label: 'Diamond', credits: 100, icon: 'bi-gem' },
  ];
  // Phase 10 Elite profile features
  eliteProfile: PublicEliteProfile | null = null;
  eliteFeedback = '';
  tourVoteProvince = 'Western Cape';
  tourVoteCity = 'Cape Town';
  showBlackBookBox = false;
  blackBookTags = '';
  blackBookNote = '';
  // Phase 12 Interactive profile features
  publicInteractive: PublicInteractiveProfile | null = null;
  activeCallSession: VideoCallSessionItem | null = null;
  interactiveFeedback = '';
  clipType: 'VIDEO' | 'VOICE' = 'VIDEO';
  clipPrompt = '';
  escrowCredits = 100;
  escrowCreatedPin = '';
  // Phase 13 & 14 Public Escort Specials, Weekly Hours & House Rules Screening Answers
  publicEscortExtras: PublicEscortExtras | null = null;
  acceptedHouseRules = false;
  screeningAnswer1 = '';
  screeningAnswer2 = '';
  screeningAnswer3 = '';
  private jsonLdElement: HTMLScriptElement | null = null;
  readonly reportCategories = [
    { value: 'SCAM_DEPOSIT', label: 'Scam / Deposit Fraud' },
    { value: 'FAKE_PHOTOS', label: 'Fake or Stolen Photos' },
    { value: 'UNDERAGE_CONCERN', label: 'Underage Concern (Urgent)' },
    { value: 'DUPLICATE_AD', label: 'Duplicate Listing' },
    { value: 'WRONG_NUMBER', label: 'Wrong / Disconnected Number' },
    { value: 'ABUSIVE_CONTENT', label: 'Abusive or Prohibited Content' },
  ];

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private service: CommonService,
    private trustSafetyService: TrustSafetyService,
    private directoryService: DirectoryService,
    private advertiserService: AdvertiserService,
    private engagementService: EngagementService,
    private platformExtras: PlatformExtrasService,
    private premiumService: PremiumService,
    private eliteService: EliteService,
    private interactiveService: InteractiveService,
    private escortToolsService: EscortToolsService,
    private titleService: Title,
    private metaService: Meta
  ) {
    this.activatedRoute.params.subscribe((params) => {
      const id = params['id'];
      const slug = params['slug'];
      if (slug) {
        this.premiumService
          .getProfileBySlug(slug)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (res) => {
              if (res?.response?.userId) {
                this.branding = res.response;
                this.loadProfileById(res.response.userId);
              }
            },
          });
      } else if (id) {
        this.loadProfileById(id);
      }
    });
    // Initialize the form group with form controls
    this.reviewForm = this.fb.group({
      name: [''],
      email: [''],
      date: [''],
      review: [''],
      customerReview: [''],
    });

    this.reportForm = this.fb.group({
      category: ['SCAM_DEPOSIT', Validators.required],
      description: ['', [Validators.maxLength(500)]],
    });

    this.inquiryForm = this.fb.group({
      bookingDate: [''],
      durationLabel: ['1 Hour'],
      locationType: ['INCALL'],
      body: ['', [Validators.required, Validators.maxLength(1000)]],
    });

    this.bookingForm = this.fb.group({
      requestedStart: ['', Validators.required],
      durationLabel: ['1 Hour', Validators.required],
      locationType: ['INCALL', Validators.required],
      quotedZar: [null],
      notes: ['', [Validators.maxLength(500)]],
    });
  }

  private loadProfileById(id: any): void {
    this.phoneRevealed = false;
    this.rates = [];
    this.reviewSummary = null;
    this.lockedPacks = [];
    this.service
      .getUserDetails(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (value: any) => {
          this.title = history?.state?.title;
          this.message = history?.state?.message;
          this.loader = false;
          this.data = value?.response;
          if (this.data?.id) {
            this.advertiserService
              .getUserRates(this.data.id)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (r) => {
                  this.rates = r?.response || [];
                },
              });
            this.engagementService
              .getApprovedReviews(this.data.id)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (rev) => {
                  this.reviewSummary = rev?.response || null;
                },
              });
            this.premiumService
              .getProfileBranding(this.data.id)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (b) => {
                  this.branding = b?.response || this.branding;
                },
              });
            this.premiumService
              .getUserLockedPacks(this.data.id)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (p) => {
                  this.lockedPacks = p?.response || [];
                },
              });
            this.eliteService
              .getPublicEliteProfile(this.data.id)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (ep) => {
                  this.eliteProfile = ep?.response || null;
                },
              });
            this.interactiveService
              .getPublicInteractiveProfile(this.data.id)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (ip) => {
                  this.publicInteractive = ip?.response || null;
                },
              });
            this.escortToolsService
              .getPublicExtras(this.data.id)
              .pipe(takeUntil(this.destroy$))
              .subscribe({
                next: (ex) => {
                  this.publicEscortExtras = ex?.response || null;
                },
              });
            this.directoryService
              .trackProfileEvent(this.data.id, 'PROFILE_VIEW')
              .pipe(takeUntil(this.destroy$))
              .subscribe();
            const seoTitle = `${this.data.nickName} in ${this.data.city || 'South Africa'} | VelvetTouch.co.za`;
            this.titleService.setTitle(seoTitle);
            this.metaService.updateTag({
              name: 'description',
              content:
                this.data.aboutMe?.slice(0, 155) ||
                `View ${this.data.nickName}'s verified profile in ${this.data.city || 'South Africa'} on VelvetTouch.co.za.`,
            });
            this.injectJsonLd(this.data);
          }
        },
        () => {}
      );
  }

  unlockPack(pack: LockedMediaPackItem): void {
    this.ppvFeedback = '';
    this.premiumService
      .unlockMediaPack(pack.packId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.ppvFeedback = res?.message || 'Pack unlocked!';
          if (res?.success && res.response) {
            const idx = this.lockedPacks.findIndex((p) => p.packId === pack.packId);
            if (idx >= 0) this.lockedPacks[idx] = res.response;
          }
        },
        error: (err) => {
          this.ppvFeedback =
            err?.error?.message || 'Log in with sufficient credits to unlock this PPV pack.';
        },
      });
  }

  sendVirtualGift(giftType: string): void {
    if (!this.data?.id) return;
    this.sendingGift = true;
    this.giftFeedback = '';
    this.premiumService
      .sendGift({
        recipientUserId: this.data.id,
        giftType,
        message: this.giftMessage.trim() || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.sendingGift = false;
          this.giftSuccess = !!res?.success;
          this.giftFeedback = res?.message || 'Gift sent!';
          if (res?.success) this.giftMessage = '';
        },
        error: (err) => {
          this.sendingGift = false;
          this.giftSuccess = false;
          this.giftFeedback =
            err?.error?.message || 'Log in with credits to send a virtual gift.';
        },
      });
  }

  submitBookingRequest(): void {
    if (!this.data?.id || this.bookingForm.invalid) return;
    this.bookingSubmitting = true;
    this.bookingFeedback = '';
    const v = this.bookingForm.value;
    const screeningLines: string[] = [];
    const rules = this.publicEscortExtras?.screeningRules;
    if (rules?.question1 && this.screeningAnswer1.trim()) {
      screeningLines.push(`Q1 (${rules.question1}): ${this.screeningAnswer1.trim()}`);
    }
    if (rules?.question2 && this.screeningAnswer2.trim()) {
      screeningLines.push(`Q2 (${rules.question2}): ${this.screeningAnswer2.trim()}`);
    }
    if (rules?.question3 && this.screeningAnswer3.trim()) {
      screeningLines.push(`Q3 (${rules.question3}): ${this.screeningAnswer3.trim()}`);
    }
    const combinedNotes = [v.notes?.trim(), screeningLines.length ? `[Screening] ${screeningLines.join(' | ')}` : '']
      .filter(Boolean)
      .join('\n');

    this.premiumService
      .createBooking({
        advertiserUserId: this.data.id,
        requestedStart: new Date(v.requestedStart).toISOString(),
        durationLabel: v.durationLabel,
        locationType: v.locationType,
        quotedZar: v.quotedZar ? Number(v.quotedZar) : null,
        notes: combinedNotes || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.bookingSubmitting = false;
          this.bookingSuccess = !!res?.success;
          this.bookingFeedback = res?.message || 'Booking request submitted.';
          if (res?.success) {
            this.bookingForm.reset({ durationLabel: '1 Hour', locationType: 'INCALL' });
            this.screeningAnswer1 = '';
            this.screeningAnswer2 = '';
            this.screeningAnswer3 = '';
            this.showBookingForm = false;
          }
        },
        error: (err) => {
          this.bookingSubmitting = false;
          this.bookingSuccess = false;
          this.bookingFeedback =
            err?.error?.message || 'Please log in to request a booking.';
        },
      });
  }

  startPaidCall(callType: 'VIDEO' | 'VOICE' | 'VIBE_CHECK'): void {
    if (!this.data?.id) return;
    this.interactiveFeedback = '';
    this.interactiveService
      .startCall(this.data.id, callType)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res?.success && res.response) {
            this.activeCallSession = res.response;
          } else {
            this.interactiveFeedback = res?.message || 'Unable to start call.';
          }
        },
        error: (err) => {
          this.interactiveFeedback = err?.error?.message || 'Please log in with sufficient credits to start a call.';
        },
      });
  }

  orderCustomClip(): void {
    if (!this.data?.id || !this.clipPrompt.trim()) return;
    this.interactiveFeedback = '';
    this.interactiveService
      .requestCustomClip(this.data.id, this.clipType, this.clipPrompt.trim())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.interactiveFeedback = res?.message || 'Custom clip requested!';
          if (res?.success) this.clipPrompt = '';
        },
        error: (err) => {
          this.interactiveFeedback = err?.error?.message || 'Unable to request custom clip.';
        },
      });
  }

  lockEscrowDeposit(): void {
    if (!this.data?.id) return;
    this.interactiveFeedback = '';
    this.escrowCreatedPin = '';
    this.interactiveService
      .lockEscrow(this.data.id, Number(this.escrowCredits))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.interactiveFeedback = res?.message || 'Escrow deposit locked!';
          if (res?.success && res.response?.plainCheckInPinOnce) {
            this.escrowCreatedPin = res.response.plainCheckInPinOnce;
          }
        },
        error: (err) => {
          this.interactiveFeedback = err?.error?.message || 'Unable to lock escrow deposit.';
        },
      });
  }

  get maskedPhone(): string {
    return this.directoryService.maskPhoneNumber(this.data?.phoneNumber);
  }

  get whatsAppUrl(): string {
    return this.directoryService.buildWhatsAppUrl(
      this.data?.phoneNumber,
      this.data?.nickName
    );
  }

  revealPhoneNumber(): void {
    this.phoneRevealed = true;
    if (this.data?.id) {
      this.directoryService
        .trackProfileEvent(this.data.id, 'PHONE_REVEAL')
        .pipe(takeUntil(this.destroy$))
        .subscribe();
    }
  }

  openWhatsApp(): void {
    if (this.data?.id) {
      this.directoryService
        .trackProfileEvent(this.data.id, 'WHATSAPP_CLICK')
        .pipe(takeUntil(this.destroy$))
        .subscribe();
    }
    window.open(this.whatsAppUrl, '_blank', 'noopener,noreferrer');
  }

  submitAbuseReport(): void {
    if (!this.data?.id || this.reportForm.invalid) {
      return;
    }
    this.reportSubmitting = true;
    this.reportFeedback = '';
    this.trustSafetyService
      .submitReport({
        reportedUserId: this.data.id,
        category: this.reportForm.value.category,
        description: this.reportForm.value.description,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.reportSubmitting = false;
          this.reportSuccess = !!res?.success;
          this.reportFeedback =
            res?.message || 'Report submitted to Trust & Safety.';
          if (res?.success) {
            this.reportForm.reset({ category: 'SCAM_DEPOSIT', description: '' });
            this.showReportForm = false;
          }
        },
        error: (err) => {
          this.reportSubmitting = false;
          this.reportSuccess = false;
          this.reportFeedback =
            err?.error?.message || 'Unable to submit report right now.';
        },
      });
  }

  rateExperience(rating: number): void {
    this.rating = rating;
  }
  customerReview(customerRating: number): void {
    this.customerRating;
  }

  showPic(event: any) {
    const imgElem = event.target;
    var target = event.target || event.srcElement || event.currentTarget;
    var srcAttr = target.attributes.src;
    this.imgSrc = srcAttr.nodeValue;
  }

  toggleFavorite(): void {
    if (!this.data?.id) return;
    this.engagementService
      .toggleFavorite(this.data.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.isFavorited = !!res?.response?.isFavorited;
          this.favoriteFeedback = res?.message || '';
        },
        error: () => {
          this.favoriteFeedback = 'Please log in to save favorites & alerts.';
        },
      });
  }

  onSubmit(): void {
    if (!this.data?.id || this.rating < 1 || !this.reviewForm.value?.review?.trim()) {
      this.reviewSuccess = false;
      this.reviewFeedback = 'Select a star rating and enter your review comment.';
      return;
    }
    this.submittingReview = true;
    this.reviewFeedback = '';
    this.engagementService
      .submitReview({
        targetUserId: this.data.id,
        rating: this.rating,
        comment: this.reviewForm.value.review.trim(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.submittingReview = false;
          this.reviewSuccess = !!res?.success;
          this.reviewFeedback =
            res?.message || 'Review submitted for moderation.';
          if (res?.success) {
            this.rating = 0;
            this.reviewForm.reset();
          }
        },
        error: (err) => {
          this.submittingReview = false;
          this.reviewSuccess = false;
          this.reviewFeedback =
            err?.error?.message || 'Please log in to submit a moderated review.';
        },
      });
  }

  subscribeFanPass(): void {
    if (!this.data?.id) return;
    this.eliteService
      .subscribeFanPass(this.data.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.eliteFeedback = res?.message || 'Fan Pass active!';
          if (res?.success && this.eliteProfile) {
            this.eliteProfile.viewerHasActiveFanPass = true;
          }
        },
        error: (err) => {
          this.eliteFeedback =
            err?.error?.message || 'Log in with credits to subscribe to this VIP Fan Pass.';
        },
      });
  }

  fundWishlist(item: WishlistEntry, credits = 25): void {
    this.eliteService
      .fundWishlistItem(item.wishlistItemId, credits)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.eliteFeedback = res?.message || 'Wishlist contribution sent!';
          if (res?.success && res.response && this.eliteProfile) {
            const idx = this.eliteProfile.wishlist.findIndex(
              (w) => w.wishlistItemId === item.wishlistItemId
            );
            if (idx >= 0) this.eliteProfile.wishlist[idx] = res.response;
          }
        },
        error: (err) => {
          this.eliteFeedback =
            err?.error?.message || 'Log in with credits to contribute to wishlist.';
        },
      });
  }

  voteTourCity(): void {
    if (!this.data?.id || !this.tourVoteCity.trim()) return;
    this.eliteService
      .voteTourDemand({
        targetUserId: this.data.id,
        province: this.tourVoteProvince.trim(),
        city: this.tourVoteCity.trim(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.eliteFeedback = res?.message || 'Tour request recorded!';
        },
        error: (err) => {
          this.eliteFeedback =
            err?.error?.message || 'Please log in to request a tour in your city.';
        },
      });
  }

  saveBlackBookNote(): void {
    if (!this.data?.id || !this.blackBookNote.trim()) return;
    this.eliteService
      .upsertBlackBookNote({
        targetUserId: this.data.id,
        tags: this.blackBookTags.trim() || undefined,
        privateNote: this.blackBookNote.trim(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.eliteFeedback = res?.message || 'Saved to your private VIP Black Book.';
          this.showBlackBookBox = false;
        },
        error: (err) => {
          this.eliteFeedback =
            err?.error?.message || 'VIP membership required for Private Black Book notes.';
        },
      });
  }

  sendBookingInquiry(): void {
    if (!this.data?.id || this.inquiryForm.invalid) return;
    this.inquirySubmitting = true;
    this.inquiryFeedback = '';
    const v = this.inquiryForm.value;
    this.platformExtras
      .sendMessage({
        recipientUserId: this.data.id,
        bookingDate: v.bookingDate ? new Date(v.bookingDate).toISOString() : null,
        durationLabel: v.durationLabel || undefined,
        locationType: v.locationType || undefined,
        body: v.body.trim(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.inquirySubmitting = false;
          this.inquirySuccess = !!res?.success;
          this.inquiryFeedback =
            res?.message || 'Booking inquiry sent directly to advertiser inbox.';
          if (res?.success) {
            this.inquiryForm.reset({ durationLabel: '1 Hour', locationType: 'INCALL', body: '' });
            this.showInquiryForm = false;
          }
        },
        error: (err) => {
          this.inquirySubmitting = false;
          this.inquirySuccess = false;
          this.inquiryFeedback =
            err?.error?.message || 'Please log in to send an in-app booking inquiry.';
        },
      });
  }

  private injectJsonLd(profile: any): void {
    if (typeof document === 'undefined') return;
    this.removeJsonLd();
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.nickName,
      description: profile.aboutMe || '',
      address: {
        '@type': 'PostalAddress',
        addressLocality: profile.city || '',
        addressRegion: profile.province || '',
        addressCountry: 'ZA',
      },
      url: typeof window !== 'undefined' ? window.location.href : '',
    });
    document.head.appendChild(script);
    this.jsonLdElement = script;
  }

  private removeJsonLd(): void {
    if (this.jsonLdElement && this.jsonLdElement.parentNode) {
      this.jsonLdElement.parentNode.removeChild(this.jsonLdElement);
      this.jsonLdElement = null;
    }
  }

  ngOnDestroy(): void {
    this.removeJsonLd();
    this.destroy$.next();
    this.destroy$.complete();
  }
}
