import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { EngagementService } from '../../services';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../testing/test-bed-defaults';
import { ReviewsComponent } from './reviews.component';

describe('ReviewsComponent', () => {
  let component: ReviewsComponent;
  let fixture: ComponentFixture<ReviewsComponent>;
  let getRecentSpy: jasmine.Spy;
  let getApprovedSpy: jasmine.Spy;
  let submitReviewSpy: jasmine.Spy;

  beforeEach(async () => {
    getRecentSpy = jasmine.createSpy('getRecentApprovedReviews').and.returnValue(
      of({
        success: true,
        message: 'Success',
        response: [
          {
            reviewId: 1,
            targetUserId: 10,
            targetNickName: 'Sasha',
            reviewerUserId: 20,
            reviewerNickName: 'VipGuest',
            rating: 5,
            comment: 'Punctual and genuine profile.',
            status: 'APPROVED',
            isVipReviewer: true,
            createdAt: new Date().toISOString(),
          },
        ],
        meta: { currentPage: 1, pageSize: 12, totalCount: 15, totalPages: 2 },
      })
    );
    getApprovedSpy = jasmine.createSpy('getApprovedReviews').and.returnValue(
      of({
        success: true,
        message: 'Success',
        response: {
          targetUserId: 10,
          averageRating: 4.8,
          totalReviews: 4,
          starCounts: { 5: 3, 4: 1, 3: 0, 2: 0, 1: 0 },
          reviews: [],
        },
      })
    );
    submitReviewSpy = jasmine
      .createSpy('submitReview')
      .and.returnValue(of({ success: true, message: 'Submitted for moderation!' }));

    await TestBed.configureTestingModule({
      declarations: [ReviewsComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [
        ...SHARED_TEST_PROVIDERS,
        {
          provide: EngagementService,
          useValue: {
            getRecentApprovedReviews: getRecentSpy,
            getApprovedReviews: getApprovedSpy,
            submitReview: submitReviewSpy,
          },
        },
      ],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load paginated community reviews and apply star/search filters', () => {
    expect(component).toBeTruthy();
    expect(getRecentSpy).toHaveBeenCalled();
    expect(component.reviews.length).toBe(1);
    expect(component.totalPages).toBe(2);

    component.searchTerm = 'Sasha';
    component.setMinRating(5);
    expect(getRecentSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({ minRating: 5, search: 'Sasha', pageNumber: 1 })
    );
  });

  it('should load rating breakdown and submit a review in profile mode', () => {
    component.targetUserId = 10;
    component.loadReviews();
    expect(getApprovedSpy).toHaveBeenCalledWith(10);
    expect(component.getStarPercent(5)).toBe(75);

    component.setRating(5);
    component.comment = 'Amazing experience, verified photos and great conversation.';
    component.submitReview();
    expect(submitReviewSpy).toHaveBeenCalledWith({
      targetUserId: 10,
      rating: 5,
      comment: 'Amazing experience, verified photos and great conversation.',
    });
    expect(component.feedbackSuccess).toBeTrue();
  });
});
