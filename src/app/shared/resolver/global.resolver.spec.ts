import { TestBed } from '@angular/core/testing';
import { GlobalResolver } from './global.resolver';
import { SHARED_TEST_IMPORTS, SHARED_TEST_PROVIDERS } from '../testing/test-bed-defaults';

describe('GlobalResolver', () => {
  let resolver: GlobalResolver;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
    });
    resolver = TestBed.inject(GlobalResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });
});
