import { TestBed } from '@angular/core/testing';
import { RealtimeService } from './realtime.service';

describe('RealtimeService', () => {
  let service: RealtimeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RealtimeService);
  });

  afterEach(() => {
    service.disconnect();
  });

  it('should be created and safely disconnect when called without a token', () => {
    expect(service).toBeTruthy();
    expect(() => service.connect('')).not.toThrow();
    expect(() => service.disconnect()).not.toThrow();
  });
});
