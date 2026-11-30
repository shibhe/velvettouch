import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environment/environment';
import { PremiumSubscriptionService } from './premium-subscription.service';

describe('PremiumSubscriptionService', () => {
  let service: PremiumSubscriptionService;
  let httpMock: HttpTestingController;
  const baseUrl = environment.apiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PremiumSubscriptionService],
    });
    service = TestBed.inject(PremiumSubscriptionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch subscription plans', () => {
    service.getPlans().subscribe((res) => {
      expect(res.success).toBeTrue();
      expect(res.response.length).toBe(2);
    });

    const req = httpMock.expectOne(`${baseUrl}Subscriptions/plans`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, response: [{ tierCode: 'FREE' }, { tierCode: 'ELITE' }] });
  });

  it('should update cached entitlements when loading my subscription', () => {
    service.getMySubscription().subscribe();

    const req = httpMock.expectOne(`${baseUrl}Subscriptions/me`);
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      response: {
        userId: 5,
        tierCode: 'ELITE',
        planName: 'Elite Creator / VIP Gold',
        status: 'ACTIVE',
        daysRemaining: 28,
        autoRenew: true,
        monthlyBonusCredits: 75,
        discountPercent: 10,
        maxGalleryPhotos: 25,
        walletCreditBalance: 100,
        entitlements: ['AUTO_BUMP', 'SAFE_DATE_GUARDIAN'],
        history: [],
      },
    });

    expect(service.hasEntitlement('AUTO_BUMP')).toBeTrue();
    expect(service.hasEntitlement('FAN_PASS_CREATOR')).toBeFalse();
  });

  it('should subscribe to a tier and toggle auto-renew', () => {
    service.subscribe({ tierCode: 'PRO', paymentProvider: 'PAYFAST', autoRenew: true }).subscribe();
    const subReq = httpMock.expectOne(`${baseUrl}Subscriptions/subscribe`);
    expect(subReq.request.method).toBe('POST');
    expect(subReq.request.body.tierCode).toBe('PRO');
    subReq.flush({ success: true, response: { tierCode: 'PRO', entitlements: ['VANITY_SLUG'], history: [] } });

    service.toggleAutoRenew(false).subscribe();
    const arReq = httpMock.expectOne(`${baseUrl}Subscriptions/auto-renew`);
    expect(arReq.request.method).toBe('PUT');
    expect(arReq.request.body).toEqual({ autoRenew: false });
    arReq.flush({ success: true, response: { tierCode: 'PRO', autoRenew: false, entitlements: ['VANITY_SLUG'], history: [] } });
  });

  it('should cancel subscription with immediate flag and reason', () => {
    service.cancelSubscription(true, 'Done testing').subscribe();
    const req = httpMock.expectOne(`${baseUrl}Subscriptions/cancel`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ immediateDowngrade: true, reason: 'Done testing' });
    req.flush({ success: true, response: { tierCode: 'FREE', status: 'FREE', entitlements: [], history: [] } });
    expect(service.hasEntitlement('VANITY_SLUG')).toBeFalse();
  });

  it('should lock premium escort features on FREE tier and unlock PRO/ELITE tools when subscribed', () => {
    service.getMySubscription().subscribe();
    httpMock.expectOne(`${baseUrl}Subscriptions/me`).flush({
      success: true,
      response: { tierCode: 'FREE', status: 'FREE', entitlements: [], history: [] },
    });
    expect(service.hasEntitlement('CLIENT_CRM')).toBeFalse();
    expect(service.hasEntitlement('VIDEO_CALLS')).toBeFalse();
    expect(service.hasEntitlement('INCOME_LEDGER')).toBeFalse();

    service.getMySubscription().subscribe();
    httpMock.expectOne(`${baseUrl}Subscriptions/me`).flush({
      success: true,
      response: {
        tierCode: 'PRO',
        status: 'ACTIVE',
        entitlements: ['CLIENT_CRM', 'PROMO_SPECIALS', 'QUICK_REPLIES'],
        history: [],
      },
    });
    expect(service.hasEntitlement('CLIENT_CRM')).toBeTrue();
    expect(service.hasEntitlement('PROMO_SPECIALS')).toBeTrue();
    expect(service.hasEntitlement('INCOME_LEDGER')).toBeFalse();
  });
});
