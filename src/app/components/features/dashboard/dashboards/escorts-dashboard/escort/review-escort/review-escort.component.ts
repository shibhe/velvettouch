import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import {
  EngagementService,
  FavoriteItem,
  ProfileReviewItem,
  UserReviewSummary,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-review-escort',
  templateUrl: './review-escort.component.html',
  styleUrls: ['./review-escort.component.css'],
})
export class ReviewEscortComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  userId = 0;
  summary: UserReviewSummary | null = null;
  favorites: FavoriteItem[] = [];
  replyDrafts: Record<number, string> = {};
  feedbackMessage = '';
  feedbackSuccess = true;
  readonly starLevels = [5, 4, 3, 2, 1];

  constructor(
    private engagementService: EngagementService,
    private _store: Store
  ) {
    this._store.pipe(takeUntil(this.destroy$)).subscribe((s: any) => {
      this.userId = Number(s?.state?.id || 0);
    });
  }

  ngOnInit(): void {
    if (this.userId > 0) {
      this.loadReviews();
      this.loadFavorites();
    }
  }

  loadReviews(): void {
    this.engagementService
      .getApprovedReviews(this.userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.summary = res?.response || null;
        },
      });
  }

  loadFavorites(): void {
    this.engagementService
      .getMyFavorites()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.favorites = res?.response || [];
        },
      });
  }

  getStarPercent(star: number): number {
    const total = this.summary?.totalReviews || 0;
    if (total === 0) return 0;
    const count = this.summary?.starCounts?.[star] || 0;
    return Math.round((count / total) * 100);
  }

  postReply(rev: ProfileReviewItem): void {
    const reply = (this.replyDrafts[rev.reviewId] || '').trim();
    if (!reply) return;
    this.engagementService
      .replyToReview(rev.reviewId, reply)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Reply posted.';
          if (res?.success) {
            rev.advertiserReply = reply;
            this.replyDrafts[rev.reviewId] = '';
          }
        },
      });
  }

  dispute(rev: ProfileReviewItem): void {
    if (!confirm('Flag this review to Trust & Safety for moderation review?')) {
      return;
    }
    this.engagementService
      .disputeReview(rev.reviewId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Review disputed.';
          this.loadReviews();
        },
      });
  }

  removeFavorite(fav: FavoriteItem): void {
    this.engagementService
      .toggleFavorite(fav.targetUserId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.favorites = this.favorites.filter(
            (f) => f.favoriteId !== fav.favoriteId
          );
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
