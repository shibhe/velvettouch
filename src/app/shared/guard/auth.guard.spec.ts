import { TestBed } from '@angular/core/testing';
import { AuthGuard } from './auth.guard';
import { SHARED_TEST_IMPORTS, SHARED_TEST_PROVIDERS } from '../testing/test-bed-defaults';

describe('AuthGuard', () => {
  let guard: AuthGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
    });
    guard = TestBed.inject(AuthGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
