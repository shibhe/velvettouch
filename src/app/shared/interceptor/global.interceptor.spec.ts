import { HttpErrorResponse, HttpHandler, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { GlobalInterceptor } from './global.interceptor';
import { PremiumSubscriptionService } from '../services';
import { SHARED_TEST_IMPORTS, SHARED_TEST_PROVIDERS } from '../testing/test-bed-defaults';

describe('GlobalInterceptor', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [...SHARED_TEST_IMPORTS],
      providers: [GlobalInterceptor, ...SHARED_TEST_PROVIDERS],
    })
  );

  it('should be created', () => {
    const interceptor: GlobalInterceptor = TestBed.inject(GlobalInterceptor);
    expect(interceptor).toBeTruthy();
  });

  it('should emit global upgrade prompt on 403 subscription-required responses', () => {
    const interceptor = TestBed.inject(GlobalInterceptor);
    const subService = TestBed.inject(PremiumSubscriptionService);
    let emittedTier = '';
    subService.upgradePrompt$.subscribe((p) => {
      if (p) emittedTier = p.requiredTier;
    });

    const mockHandler: HttpHandler = {
      handle: () =>
        throwError(
          () =>
            new HttpErrorResponse({
              status: 403,
              error: {
                success: false,
                message: 'Upgrade to ELITE to unlock VIDEO CALLS.',
                response: {
                  featureKey: 'VIDEO_CALLS',
                  hasAccess: false,
                  currentTier: 'FREE',
                  requiredTier: 'ELITE',
                  upgradeMessage: 'Upgrade to ELITE to unlock VIDEO CALLS.',
                },
              },
            })
        ),
    };

    interceptor.intercept(new HttpRequest('PUT', '/api/Interactive/calls/settings', {}), mockHandler).subscribe({
      error: () => {},
    });

    expect(emittedTier).toBe('ELITE');
  });
});
