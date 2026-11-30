import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Config } from '../configs/app-config';
import { RoleFeaturesService } from './role-features.service';

describe('RoleFeaturesService', () => {
  let service: RoleFeaturesService;
  let httpMock: HttpTestingController;
  const baseUrl = `${Config.baseUrl}RoleFeatures`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RoleFeaturesService],
    });
    service = TestBed.inject(RoleFeaturesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('calls VIP Lounge endpoint', () => {
    service.getVipLounge().subscribe((res) => {
      expect(res.success).toBeTrue();
    });
    const req = httpMock.expectOne(`${baseUrl}/vip/lounge`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, response: { incognitoMode: false, exclusiveProfiles: [], activeStories: [] } });
  });

  it('calls Escort profile completeness endpoint', () => {
    service.getProfileCompleteness().subscribe((res) => {
      expect(res.response.scorePercent).toBe(80);
    });
    const req = httpMock.expectOne(`${baseUrl}/escort/completeness`);
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, response: { scorePercent: 80, completedCount: 5, totalCount: 6, items: [] } });
  });

  it('posts Admin bulk user action', () => {
    service.bulkUserAction({ userIds: [1, 2], action: 'ACTIVATE' }).subscribe((res) => {
      expect(res.response.processedCount).toBe(2);
    });
    const req = httpMock.expectOne(`${baseUrl}/admin/users/bulk-action`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ userIds: [1, 2], action: 'ACTIVATE' });
    req.flush({ success: true, response: { processedCount: 2, skippedCount: 0, warnings: [] } });
  });

  it('calls Super User session revocation endpoint', () => {
    service.revokeUserSessions(42).subscribe((res) => {
      expect(res.success).toBeTrue();
    });
    const req = httpMock.expectOne(`${baseUrl}/system/revoke-session/42`);
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, message: 'Revoked' });
  });
});
