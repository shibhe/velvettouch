import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { RoleType, normalizeRoleType } from 'src/app/shared/model';
import { escortMenu } from 'src/app/shared/model/data';
import {
  AdvertiserAnalytics,
  AdvertiserService,
  AvailabilityStatus,
  DirectoryService,
  EngagementService,
  FavoriteItem,
  LocationCity,
  LocationProvince,
  PlatformExtrasService,
  PremiumService,
  ProfileCompleteness,
  RoleFeaturesService,
  SavedSearchItem,
  TouringScheduleItem,
  VipTierPlan,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-escort',
  templateUrl: './escort.component.html',
  styleUrls: ['./escort.component.scss'],
})
export class EscortComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  readonly RoleType = RoleType;
  userDetailsForm: FormGroup;
  tourForm: FormGroup;

  data = {
    phoneNumber: '',
    nickName: '',
    isActive: '',
    role: '' as string,
  };
  currentRole: RoleType | null = null;
  isActive = true;
  escortMenu = escortMenu;
  isUpdate = false;

  // Live Available Now state (ESCORT)
  availability: AvailabilityStatus | null = null;
  selectedDurationHours = 4;
  availabilityNote = '';
  updatingAvailability = false;
  availabilityFeedback = '';

  // Touring Schedules state (ESCORT)
  provinces: LocationProvince[] = [];
  tourCities: LocationCity[] = [];
  touringSchedules: TouringScheduleItem[] = [];
  savingTour = false;
  tourFeedback = '';

  // Advertiser Analytics & Profile Completeness (ESCORT)
  analytics: AdvertiserAnalytics | null = null;
  analyticsDays = 30;
  completeness: ProfileCompleteness | null = null;

  // 24h Story / Video Intro state (ESCORT)
  storyMediaType: 'IMAGE' | 'VIDEO' = 'IMAGE';
  storyMediaData = '';
  storyMediaUrl = '';
  storyCaption = '';
  publishingStory = false;
  storyFeedback = '';

  // Client / VIP Home state (VIEWER / VIP)
  favorites: FavoriteItem[] = [];
  savedSearches: SavedSearchItem[] = [];
  vipPlans: VipTierPlan[] = [];
  selectedVipProvider = 'PAYFAST';
  upgradingVip = false;
  vipUpgradeMessage = '';

  constructor(
    private fb: FormBuilder,
    private _store: Store,
    private activatedRoute: ActivatedRoute,
    private directoryService: DirectoryService,
    private advertiserService: AdvertiserService,
    private platformExtras: PlatformExtrasService,
    private engagementService: EngagementService,
    private roleFeaturesService: RoleFeaturesService,
    private premiumService: PremiumService
  ) {
    this._store.pipe(takeUntil(this.destroy$)).subscribe((store: any) => {
      this.data = {
        nickName: store.state.nickName,
        phoneNumber: store.state.phoneNumber,
        isActive: store.state.isActive,
        role: store.state.role,
      };
      this.currentRole = normalizeRoleType(store.state.role);
    });

    this.userDetailsForm = this.fb.group({
      nickname: [this.data.nickName, Validators.required],
      phoneNumber: [
        this.data.phoneNumber,
        [Validators.required, Validators.pattern(/^\d{10}$/)],
      ],
    });

    this.tourForm = this.fb.group({
      province: ['', Validators.required],
      city: ['', Validators.required],
      town: [''],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      notes: [''],
    });
  }

  get isClientRole(): boolean {
    return (
      this.currentRole === RoleType.VIEWER || this.currentRole === RoleType.VIP
    );
  }

  get isVipRole(): boolean {
    return this.currentRole === RoleType.VIP;
  }

  ngOnInit(): void {
    if (this.isClientRole) {
      this.loadClientOverview();
    } else {
      this.loadAvailability();
      this.loadLocations();
      this.loadMyTouringSchedules();
      this.loadAnalytics(30);
      this.loadCompleteness();
    }
  }

  loadClientOverview(): void {
    this.engagementService
      .getMyFavorites()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.favorites = res?.response || [];
      });
    this.roleFeaturesService
      .getMySavedSearches()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.savedSearches = res?.response || [];
      });
    this.premiumService
      .getVipPlans()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.vipPlans = res?.response || [];
      });
  }

  subscribeVipTier(tierCode: string): void {
    this.upgradingVip = true;
    this.vipUpgradeMessage = '';
    this.premiumService
      .subscribeVipTier({
        tierCode,
        paymentProvider: this.selectedVipProvider,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.upgradingVip = false;
          this.vipUpgradeMessage =
            res?.message || 'VIP membership activated! Please sign in again to refresh VIP privileges.';
        },
        error: (err) => {
          this.upgradingVip = false;
          this.vipUpgradeMessage =
            err?.error?.message || 'Could not complete VIP checkout.';
        },
      });
  }

  upgradeToVip(): void {
    this.upgradingVip = true;
    this.vipUpgradeMessage = '';
    this.roleFeaturesService
      .upgradeViewerToVip()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.upgradingVip = false;
          this.vipUpgradeMessage =
            res?.message || 'Upgraded to VIP! Please sign in again to refresh privileges.';
        },
        error: (err) => {
          this.upgradingVip = false;
          this.vipUpgradeMessage =
            err?.error?.message || 'Could not complete VIP upgrade.';
        },
      });
  }

  loadCompleteness(): void {
    this.roleFeaturesService
      .getProfileCompleteness()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.completeness = res?.response || null;
        },
      });
  }

  loadAnalytics(days: number): void {
    this.analyticsDays = days;
    this.advertiserService
      .getMyAnalytics(days)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.analytics = res?.response || null;
        },
      });
  }

  loadAvailability(): void {
    this.directoryService
      .getMyAvailability()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.availability = res?.response || null;
          this.availabilityNote = this.availability?.message || '';
        },
      });
  }

  setAvailability(makeAvailable: boolean): void {
    this.updatingAvailability = true;
    this.availabilityFeedback = '';
    this.directoryService
      .updateMyAvailability({
        isAvailable: makeAvailable,
        durationHours: Number(this.selectedDurationHours) || 4,
        message: this.availabilityNote?.trim() || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.updatingAvailability = false;
          this.availability = res?.response || null;
          this.availabilityFeedback = res?.message || 'Status updated.';
        },
        error: (err) => {
          this.updatingAvailability = false;
          this.availabilityFeedback =
            err?.error?.message || 'Unable to update availability.';
        },
      });
  }

  loadLocations(): void {
    this.directoryService
      .getLocations()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.provinces = res?.response || [];
        },
      });
  }

  onTourProvinceChange(): void {
    const prov = this.tourForm.get('province')?.value;
    const match = this.provinces.find((p) => p.province === prov);
    this.tourCities = match ? match.cities : [];
    this.tourForm.get('city')?.setValue('');
  }

  loadMyTouringSchedules(): void {
    this.directoryService
      .getMyTouringSchedules()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.touringSchedules = res?.response || [];
        },
      });
  }

  addTouringSchedule(): void {
    if (this.tourForm.invalid) {
      this.tourForm.markAllAsTouched();
      return;
    }
    this.savingTour = true;
    this.tourFeedback = '';
    this.directoryService
      .createTouringSchedule(this.tourForm.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.savingTour = false;
          this.tourFeedback = res?.message || 'Touring schedule saved.';
          if (res?.success) {
            this.tourForm.reset();
            this.tourCities = [];
            this.loadMyTouringSchedules();
          }
        },
        error: (err) => {
          this.savingTour = false;
          this.tourFeedback =
            err?.error?.message || 'Unable to add touring schedule.';
        },
      });
  }

  removeTouringSchedule(id: number): void {
    this.directoryService
      .deleteTouringSchedule(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.touringSchedules = this.touringSchedules.filter(
            (t) => t.touringScheduleId !== id
          );
        },
      });
  }

  onUpdate() {
    this.isUpdate = !this.isUpdate;
  }

  sendRequest() {
    const phoneNumber = '+27730352711';
    const message =
      'Thank you for contacting VelvetTouch.co.za! Please let us know how we can help you.';
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, '_blank');
  }

  onStoryFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement)?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.storyMediaData = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  publishStory(): void {
    if (!this.storyMediaData && !this.storyMediaUrl.trim()) {
      this.storyFeedback = 'Upload an image or provide a video/image URL.';
      return;
    }
    this.publishingStory = true;
    this.storyFeedback = '';
    this.platformExtras
      .publishStory({
        mediaType: this.storyMediaType,
        mediaData: this.storyMediaData || undefined,
        mediaUrl: this.storyMediaUrl.trim() || undefined,
        caption: this.storyCaption.trim() || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.publishingStory = false;
          this.storyFeedback = res?.message || '24-hour story published!';
          if (res?.success) {
            this.storyMediaData = '';
            this.storyMediaUrl = '';
            this.storyCaption = '';
          }
        },
        error: (err) => {
          this.publishingStory = false;
          this.storyFeedback = err?.error?.message || 'Could not publish story.';
        },
      });
  }

  toggleStatus(): void {
    this.isActive = !this.isActive;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
