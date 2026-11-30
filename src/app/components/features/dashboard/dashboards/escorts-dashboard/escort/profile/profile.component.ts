import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  AdvertiserService,
  FullProfile,
  MySubscriptionStatus,
  PremiumSubscriptionService,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  user: any;
  fullProfile: FullProfile | null = null;
  subscription: MySubscriptionStatus | null = null;
  uploadingPhoto = false;
  photoFeedback = '';

  constructor(
    private activatedRoute: ActivatedRoute,
    private advertiserService: AdvertiserService,
    private subscriptionService: PremiumSubscriptionService
  ) {
    this.user = this.activatedRoute.snapshot.data['user'];
  }

  ngOnInit(): void {
    this.loadProfileHeader();
    this.subscriptionService
      .getMySubscription()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.subscription = res?.response || null;
        },
        error: () => {},
      });
  }

  loadProfileHeader(): void {
    this.advertiserService
      .getMyFullProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res?.response) {
            this.fullProfile = res.response;
          }
        },
        error: () => {},
      });
  }

  get avatarSrc(): string | null {
    if (this.fullProfile?.primaryPhotoUrl) return this.fullProfile.primaryPhotoUrl;
    if (this.fullProfile?.primaryPhotoBase64) {
      return `data:image/jpeg;base64,${this.fullProfile.primaryPhotoBase64}`;
    }
    return null;
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;

    this.uploadingPhoto = true;
    this.photoFeedback = '';
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = String(reader.result || '');
      this.advertiserService
        .uploadGalleryMedia({
          imageName: file.name || 'avatar.jpg',
          base64Image: base64,
          isProfilePicture: true,
          isVipPrivate: false,
        })
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            this.uploadingPhoto = false;
            this.photoFeedback = res?.success
              ? 'Profile photo updated!'
              : res?.message || 'Unable to update photo.';
            if (res?.success) {
              this.loadProfileHeader();
            }
          },
          error: () => {
            this.uploadingPhoto = false;
            this.photoFeedback = 'Unable to upload profile photo.';
          },
        });
    };
    reader.readAsDataURL(file);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
