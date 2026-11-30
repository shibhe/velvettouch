import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environment/environment';
import { EscortToolsService } from './escort-tools.service';

describe('EscortToolsService', () => {
  let service: EscortToolsService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}EscortTools`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EscortToolsService],
    });
    service = TestBed.inject(EscortToolsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load the Escort Command Center summary', () => {
    service.getCommandCenter().subscribe((res) => {
      expect(res.success).toBeTrue();
      expect(res.response.pendingBookings).toBe(2);
    });
    const req = httpMock.expectOne(`${baseUrl}/command-center`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, response: { pendingBookings: 2, monthNetProfitZar: 4500 } });
  });

  it('should save a client note to the private CRM book', () => {
    service.upsertClientNote({ clientAlias: 'Alex', trustTag: 'VIP_REGULAR', visitCount: 2 }).subscribe();
    const req = httpMock.expectOne(`${baseUrl}/client-book`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.clientAlias).toBe('Alex');
    req.flush({ success: true, response: { clientNoteId: 1, clientAlias: 'Alex' } });
  });

  it('should log an expense and request SARS income CSV export', () => {
    service.addExpense('TRAVEL', 'Uber Sandton', 180).subscribe();
    const expReq = httpMock.expectOne(`${baseUrl}/expenses`);
    expect(expReq.request.method).toBe('POST');
    expReq.flush({ success: true, response: { expenseId: 5 } });

    service.downloadIncomeCsv(365).subscribe((blob) => {
      expect(blob).toBeTruthy();
    });
    const csvReq = httpMock.expectOne(`${baseUrl}/income/csv?days=365`);
    expect(csvReq.request.method).toBe('GET');
    csvReq.flush(new Blob(['Type,AmountZAR\n'], { type: 'text/csv' }));
  });

  it('should fetch public specials, weekly schedule, and screening rules', () => {
    service.getPublicExtras(10).subscribe((res) => {
      expect(res.success).toBeTrue();
      expect(res.response.activeSpecials.length).toBe(1);
    });
    const req = httpMock.expectOne(`${baseUrl}/public/10`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, response: { escortUserId: 10, activeSpecials: [{ title: 'Deal' }], schedule: { weeklyHours: [], blackoutDates: [] } } });
  });

  it('should fetch and create escort quick-reply templates', () => {
    service.createQuickReply({ title: 'Rates', category: 'RATES', body: 'See profile.' }).subscribe((res) => {
      expect(res.success).toBeTrue();
    });
    const postReq = httpMock.expectOne(`${baseUrl}/quick-replies`);
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ success: true, response: { quickReplyId: 1, title: 'Rates', category: 'RATES', body: 'See profile.' } });

    service.getQuickReplies().subscribe((res) => {
      expect(res.response.length).toBe(1);
    });
    const getReq = httpMock.expectOne(`${baseUrl}/quick-replies`);
    expect(getReq.request.method).toBe('GET');
    getReq.flush({ success: true, response: [{ quickReplyId: 1, title: 'Rates', category: 'RATES', body: 'See profile.' }] });
  });
});
