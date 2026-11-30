import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import {
  AdvertiserService,
  GalleryMediaItem,
  MySubscriptionStatus,
  PremiumSubscriptionService,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-gallery',
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss'],
})
export class GalleryComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  userId = 0;
  photos: GalleryMediaItem[] = [];
  mySubscription: MySubscriptionStatus | null = null;
  uploadAsVipPrivate = false;
  uploadAsPrimary = false;
  uploading = false;
  loading = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private advertiserService: AdvertiserService,
    private _store: Store,
    private subscriptionService: PremiumSubscriptionService
  ) {
    this._store.pipe(takeUntil(this.destroy$)).subscribe((s: any) => {
      this.userId = Number(s?.state?.id || 0);
    });
  }

  get maxPhotos(): number {
    return this.mySubscription?.maxGalleryPhotos || 4;
  }

  get planName(): string {
    return this.mySubscription?.planName || 'Free Basic';
  }

  get isAtQuota(): boolean {
    return this.photos.length >= this.maxPhotos;
  }

  get canUseVipPrivate(): boolean {
    return !!this.mySubscription?.entitlements?.includes('VIP_GALLERIES');
  }

  ngOnInit(): void {
    this.subscriptionService
      .getMySubscription()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.mySubscription = res?.response || null;
        },
        error: () => {},
      });
    if (this.userId > 0) {
      this.loadGallery();
    }
  }

  loadGallery(): void {
    this.loading = true;
    this.advertiserService
      .getUserGallery(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.photos = res?.response || [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      this.feedbackSuccess = false;
      this.feedbackMessage = 'Photo exceeds 5 MB maximum upload size.';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.uploading = true;
      this.feedbackMessage = '';
      this.advertiserService
        .uploadGalleryMedia({
          imageName: file.name,
          base64Image: String(reader.result || ''),
          isProfilePicture: this.uploadAsPrimary,
          isVipPrivate: this.uploadAsVipPrivate,
        })
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            this.uploading = false;
            this.feedbackSuccess = !!res?.success;
            this.feedbackMessage = res?.message || 'Photo uploaded.';
            input.value = '';
            if (res?.success) {
              this.loadGallery();
            }
          },
          error: (err) => {
            this.uploading = false;
            this.feedbackSuccess = false;
            this.feedbackMessage =
              err?.error?.message || 'Failed to upload photo.';
          },
        });
    };
    reader.readAsDataURL(file);
  }

  setPrimary(photo: GalleryMediaItem): void {
    this.advertiserService
      .setPrimaryPhoto(photo.galleryId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Primary photo updated.';
          this.loadGallery();
        },
      });
  }

  toggleVipPrivate(photo: GalleryMediaItem): void {
    this.advertiserService
      .setVipPrivate(photo.galleryId, !photo.isVipPrivate)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Visibility updated.';
          this.loadGallery();
        },
        error: (err) => {
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Elite subscription required for VIP Private albums.';
        },
      });
  }

  movePhoto(index: number, direction: -1 | 1): void {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= this.photos.length) return;
    const copy = [...this.photos];
    [copy[index], copy[targetIndex]] = [copy[targetIndex], copy[index]];
    this.photos = copy;
    this.advertiserService
      .reorderGallery(this.photos.map((p) => p.galleryId))
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  deletePhoto(photo: GalleryMediaItem): void {
    if (!confirm('Delete this photo from your gallery?')) return;
    this.advertiserService
      .deleteGalleryMedia(photo.galleryId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Photo deleted.';
          this.photos = this.photos.filter(
            (p) => p.galleryId !== photo.galleryId
          );
        },
      });
  }

  getImageSrc(photo: GalleryMediaItem): string {
    if (photo.mediaUrl) return photo.mediaUrl;
    return photo.imageBase64 ? `data:image/jpeg;base64,${photo.imageBase64}` : '';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
