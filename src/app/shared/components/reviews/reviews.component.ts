import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  EngagementService,
  ProfileReviewItem,
  UserReviewSummary,
} from '../../services';

@Component({
  selector: 'oln-reviews',
  templateUrl: './reviews.component.html',
  styleUrls: ['./reviews.component.scss'],
})
export class ReviewsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() targetUserId: number | null = null;
  @Input() targetNickName = '';

  private destroy$ = new Subject<void>();

  // Profile mode state
  summary: UserReviewSummary | null = null;
  reviews: ProfileReviewItem[] = [];
  loading = false;

  // Community directory mode state (filters & pagination)
  searchTerm = '';
  minRating: number | null = null;
  currentPage = 1;
  totalPages = 1;
  totalCount = 0;
  readonly pageSize = 12;

  // Submit new review form (Profile mode)
  selectedRating = 5;
  hoverRating = 0;
  comment = '';
  submitting = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  readonly stars = [1, 2, 3, 4, 5];
  readonly breakdownStars = [5, 4, 3, 2, 1];

  constructor(private engagementService: EngagementService) {}

  get isProfileMode(): boolean {
    return !!this.targetUserId && this.targetUserId > 0;
  }

  ngOnInit(): void {
    this.loadReviews();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['targetUserId'] && !changes['targetUserId'].firstChange) {
      this.currentPage = 1;
      this.loadReviews();
    }
  }

  loadReviews(): void {
    this.loading = true;
    if (this.isProfileMode && this.targetUserId) {
      this.engagementService
        .getApprovedReviews(this.targetUserId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            this.loading = false;
            this.summary = res?.response || null;
            this.reviews = this.summary?.reviews || [];
            this.totalCount = this.summary?.totalReviews || this.reviews.length;
            this.totalPages = 1;
          },
          error: () => {
            this.loading = false;
            this.summary = null;
            this.reviews = [];
          },
        });
      return;
    }

    this.engagementService
      .getRecentApprovedReviews({
        pageNumber: this.currentPage,
        pageSize: this.pageSize,
        minRating: this.minRating,
        search: this.searchTerm,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.reviews = res?.response || [];
          this.totalCount = res?.meta?.totalCount ?? this.reviews.length;
          this.currentPage = res?.meta?.currentPage || this.currentPage;
          this.totalPages =
            res?.meta?.totalPages ||
            Math.max(1, Math.ceil(this.totalCount / this.pageSize));
        },
        error: () => {
          this.loading = false;
          this.reviews = [];
          this.totalCount = 0;
          this.totalPages = 1;
        },
      });
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadReviews();
  }

  setMinRating(rating: number | null): void {
    this.minRating = rating;
    this.currentPage = 1;
    this.loadReviews();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.minRating = null;
    this.currentPage = 1;
    this.loadReviews();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadReviews();
  }

  setRating(star: number): void {
    this.selectedRating = star;
  }

  getStarPercent(star: number): number {
    const total = this.summary?.totalReviews || 0;
    if (!total) return 0;
    const count = this.summary?.starCounts?.[star] || 0;
    return Math.round((count / total) * 100);
  }

  submitReview(): void {
    if (!this.targetUserId || this.comment.trim().length < 10) {
      this.feedbackSuccess = false;
      this.feedbackMessage = 'Please write at least 10 characters for your review.';
      return;
    }
    this.submitting = true;
    this.feedbackMessage = '';
    this.engagementService
      .submitReview({
        targetUserId: this.targetUserId,
        rating: this.selectedRating,
        comment: this.comment.trim(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.submitting = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage =
            res?.message || 'Review submitted for moderation!';
          if (res?.success) {
            this.comment = '';
            this.selectedRating = 5;
          }
        },
        error: (err) => {
          this.submitting = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message ||
            'Please log in to submit a verified member review.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
