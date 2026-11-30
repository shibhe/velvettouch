import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Config } from '../configs/app-config';
import { PremiumService } from './premium.service';

describe('PremiumService', () => {
  let service: PremiumService;
  let httpMock: HttpTestingController;
  const baseUrl = `${Config.baseUrl}Premium`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PremiumService],
    });
    service = TestBed.inject(PremiumService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches active city hero slots', () => {
    service.getActiveHeroSlots('Gauteng', 'Johannesburg').subscribe((res) => {
      expect(res.success).toBeTrue();
    });
    const req = httpMock.expectOne(`${baseUrl}/hero-slots?province=Gauteng&city=Johannesburg`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, response: [] });
  });

  it('unlocks a PPV locked media pack', () => {
    service.unlockMediaPack(12).subscribe((res) => {
      expect(res.response.isUnlocked).toBeTrue();
    });
    const req = httpMock.expectOne(`${baseUrl}/ppv/packs/12/unlock`);
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, response: { packId: 12, isUnlocked: true, unlockedMediaItems: ['a'] } });
  });

  it('sends a virtual gift', () => {
    service.sendGift({ recipientUserId: 9, giftType: 'DIAMOND', message: 'Great!' }).subscribe((res) => {
      expect(res.success).toBeTrue();
    });
    const req = httpMock.expectOne(`${baseUrl}/gifts/send`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.giftType).toBe('DIAMOND');
    req.flush({ success: true, response: { giftId: 1, giftType: 'DIAMOND' } });
  });

  it('submits a structured booking request', () => {
    service.createBooking({
      advertiserUserId: 5,
      requestedStart: '2026-12-01T18:00:00Z',
      durationLabel: '1 Hour',
      locationType: 'INCALL',
      quotedZar: 1500,
    }).subscribe((res) => {
      expect(res.success).toBeTrue();
    });
    const req = httpMock.expectOne(`${baseUrl}/bookings`);
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, response: { bookingId: 3, status: 'PENDING' } });
  });
});
