import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Config } from '../configs/app-config';
import { EliteService } from './elite.service';

describe('EliteService', () => {
  let service: EliteService;
  let httpMock: HttpTestingController;
  const baseUrl = `${Config.baseUrl}Elite`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EliteService],
    });
    service = TestBed.inject(EliteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('starts a Safe-Date Guardian check-in timer', () => {
    service
      .startSafetyCheckIn({
        emergencyContactName: 'Agency Desk',
        emergencyContactPhone: '+27821234567',
        durationMinutes: 60,
        safePin: '1234',
      })
      .subscribe((res) => {
        expect(res.success).toBeTrue();
      });
    const req = httpMock.expectOne(`${baseUrl}/safety/start`);
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, response: { checkInId: 1, status: 'ACTIVE' } });
  });

  it('funds a wishlist item with credits', () => {
    service.fundWishlistItem(7, 50).subscribe((res) => {
      expect(res.response.percentFunded).toBe(50);
    });
    const req = httpMock.expectOne(`${baseUrl}/wishlist/7/fund`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ credits: 50 });
    req.flush({ success: true, response: { wishlistItemId: 7, percentFunded: 50 } });
  });

  it('fetches VIP 24h early access feed', () => {
    service.getEarlyAccessFeed().subscribe((res) => {
      expect(res.success).toBeTrue();
    });
    const req = httpMock.expectOne(`${baseUrl}/vip/early-access`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, response: { newVerifiedArrivals: [], freshTours: [] } });
  });
});
