import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import {
  EngagementService,
  FavoriteItem,
  ProfileReviewItem,
  RoleFeaturesService,
  SavedSearchItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-favorites',
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.scss'],
})
export class FavoritesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  favorites: FavoriteItem[] = [];
  savedSearches: SavedSearchItem[] = [];
  myReviews: ProfileReviewItem[] = [];
  searchForm: FormGroup;
  loading = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private fb: FormBuilder,
    private engagementService: EngagementService,
    private roleFeaturesService: RoleFeaturesService
  ) {
    this.searchForm = this.fb.group({
      label: ['', [Validators.required, Validators.maxLength(100)]],
      province: [''],
      city: [''],
      keyword: [''],
      availableNowOnly: [true],
      verifiedOnly: [true],
      alertEnabled: [true],
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.engagementService
      .getMyFavorites()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.favorites = res?.response || [];
        },
        error: () => {
          this.loading = false;
        },
      });

    this.roleFeaturesService
      .getMySavedSearches()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.savedSearches = res?.response || [];
      });

    this.roleFeaturesService
      .getMySubmittedReviews()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.myReviews = res?.response || [];
      });
  }

  removeFavorite(fav: FavoriteItem): void {
    this.engagementService
      .toggleFavorite(fav.targetUserId, fav.alertOnAvailable, fav.alertOnTouring)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.favorites = this.favorites.filter(
          (f) => f.favoriteId !== fav.favoriteId
        );
      });
  }

  saveSearch(): void {
    if (this.searchForm.invalid) return;
    this.roleFeaturesService
      .createSavedSearch(this.searchForm.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Saved search created.';
          if (res?.success) {
            this.searchForm.reset({
              availableNowOnly: true,
              verifiedOnly: true,
              alertEnabled: true,
            });
            this.loadAll();
          }
        },
        error: (err) => {
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Could not save search.';
        },
      });
  }

  deleteSavedSearch(id: number): void {
    this.roleFeaturesService
      .deleteSavedSearch(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.savedSearches = this.savedSearches.filter(
          (s) => s.savedSearchId !== id
        );
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
