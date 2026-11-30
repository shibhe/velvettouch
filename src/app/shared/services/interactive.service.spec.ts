import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environment/environment';
import { InteractiveService } from './interactive.service';

describe('InteractiveService', () => {
  let service: InteractiveService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}Interactive`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [InteractiveService],
    });
    service = TestBed.inject(InteractiveService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should initiate a WebRTC paid video call session', () => {
    service.startCall(42, 'VIDEO').subscribe((res) => {
      expect(res.success).toBeTrue();
      expect(res.response.callSessionId).toBe(99);
    });

    const req = httpMock.expectOne(`${baseUrl}/calls/start`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ escortUserId: 42, callType: 'VIDEO' });
    req.flush({ success: true, response: { callSessionId: 99, status: 'RINGING' } });
  });

  it('should lock and release an escrow booking deposit with Meetup PIN', () => {
    service.lockEscrow(42, 100).subscribe();
    const lockReq = httpMock.expectOne(`${baseUrl}/escrow/lock`);
    expect(lockReq.request.method).toBe('POST');
    lockReq.flush({ success: true, response: { escrowId: 7, status: 'HELD', plainCheckInPinOnce: '4821' } });

    service.releaseEscrow(7, '4821').subscribe();
    const relReq = httpMock.expectOne(`${baseUrl}/escrow/7/release`);
    expect(relReq.request.method).toBe('POST');
    expect(relReq.request.body).toEqual({ checkInPin: '4821' });
    relReq.flush({ success: true, response: { escrowId: 7, status: 'RELEASED' } });
  });

  it('should send enhanced view-once / PPV chat media and unlock PPV', () => {
    service.sendEnhancedMessage({ recipientUserId: 5, body: 'Private', isViewOnce: true, ppvPriceCredits: 20 }).subscribe();
    const sendReq = httpMock.expectOne(`${baseUrl}/chat/send`);
    expect(sendReq.request.method).toBe('POST');
    sendReq.flush({ success: true, response: { messageId: 12 } });

    service.unlockChatPpv(12).subscribe();
    const unlockReq = httpMock.expectOne(`${baseUrl}/chat/12/unlock`);
    expect(unlockReq.request.method).toBe('POST');
    unlockReq.flush({ success: true, response: { messageId: 12, isPpvUnlocked: true } });
  });

  it('should mint and redeem Velvet Gift Vouchers', () => {
    service.createGiftVoucher(50, 'VIP gift').subscribe();
    const createReq = httpMock.expectOne(`${baseUrl}/rewards/vouchers/create`);
    expect(createReq.request.method).toBe('POST');
    createReq.flush({ success: true, response: { code: 'VT-GIFT-AAAA-BBBB', creditsValue: 50 } });

    service.redeemGiftVoucher('VT-GIFT-AAAA-BBBB').subscribe();
    const redeemReq = httpMock.expectOne(`${baseUrl}/rewards/vouchers/redeem`);
    expect(redeemReq.request.method).toBe('POST');
    redeemReq.flush({ success: true, response: { creditsAdded: 50 } });
  });
});
