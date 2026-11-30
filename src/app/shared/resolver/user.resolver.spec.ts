import { TestBed } from '@angular/core/testing';
import { UserResolver } from './user.resolver';
import { SHARED_TEST_IMPORTS, SHARED_TEST_PROVIDERS } from '../testing/test-bed-defaults';

describe('UserResolver', () => {
  let resolver: UserResolver;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
    });
    resolver = TestBed.inject(UserResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });
});
