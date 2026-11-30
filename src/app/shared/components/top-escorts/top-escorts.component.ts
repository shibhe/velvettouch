import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { images } from '../../model';
import {
  DirectoryListingItem,
  DirectoryService,
  PlatformExtrasService,
} from '../../services';

@Component({
  selector: 'oln-top-escorts',
  templateUrl: './top-escorts.component.html',
  styleUrls: ['./top-escorts.component.scss'],
})
export class TopEscortsComponent implements OnInit, OnDestroy {
  @Input() compact = false;
  @Input() limit = 12;

  private destroy$ = new Subject<void>();

  escorts: DirectoryListingItem[] = [];
  loading = false;
  lowDataMode = false;
  fallbackPicture = images.picture;

  selectedCity = '';
  verifiedOnly = false;
  availableNowOnly = false;

  readonly quickCities = [
    { label: 'All South Africa', value: '' },
    { label: 'Johannesburg', value: 'Johannesburg' },
    { label: 'Pretoria', value: 'Pretoria' },
    { label: 'Cape Town', value: 'Cape Town' },
    { label: 'Durban', value: 'Durban' },
    { label: 'Witbank', value: 'Witbank' },
  ];

  readonly stars = [1, 2, 3, 4, 5];

  constructor(
    private directoryService: DirectoryService,
    private platformExtras: PlatformExtrasService
  ) {}

  ngOnInit(): void {
    this.lowDataMode = this.platformExtras.isLowDataMode;
    this.platformExtras.lowDataMode$
      .pipe(takeUntil(this.destroy$))
      .subscribe((enabled) => {
        this.lowDataMode = enabled;
      });
    this.loadTopRated();
  }

  loadTopRated(): void {
    this.loading = true;
    this.directoryService
      .getTopRated({
        city: this.selectedCity || undefined,
        verifiedOnly: this.verifiedOnly,
        availableNowOnly: this.availableNowOnly,
        limit: this.compact ? Math.min(this.limit, 8) : this.limit,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.escorts = res?.response || [];
          this.loading = false;
        },
        error: () => {
          this.escorts = [];
          this.loading = false;
        },
      });
  }

  selectCity(city: string): void {
    if (this.selectedCity === city) return;
    this.selectedCity = city;
    this.loadTopRated();
  }

  toggleVerified(): void {
    this.verifiedOnly = !this.verifiedOnly;
    this.loadTopRated();
  }

  toggleAvailableNow(): void {
    this.availableNowOnly = !this.availableNowOnly;
    this.loadTopRated();
  }

  resetFilters(): void {
    this.selectedCity = '';
    this.verifiedOnly = false;
    this.availableNowOnly = false;
    this.loadTopRated();
  }

  getStarClass(rating: number | undefined, starIndex: number): string {
    const val = rating || 0;
    if (val >= starIndex) return 'bi-star-fill text-warning';
    if (val >= starIndex - 0.5) return 'bi-star-half text-warning';
    return 'bi-star text-secondary';
  }

  getRankBadgeClass(index: number): string {
    if (index === 0) return 'rank-gold';
    if (index === 1) return 'rank-silver';
    if (index === 2) return 'rank-bronze';
    return 'rank-default';
  }

  getProfileLink(item: DirectoryListingItem): string[] {
    if (item.vanitySlug) {
      return ['/oln/p', item.vanitySlug];
    }
    return ['/oln/escorts/escorts-details', String(item.id)];
  }

  getImageSrc(item: DirectoryListingItem): string {
    const raw = item.picture || this.fallbackPicture;
    if (!raw) return '';
    return raw.startsWith('data:') || raw.startsWith('http')
      ? raw
      : `data:image/png;base64,${raw}`;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
