import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AGE_GATE_STORAGE_KEY, AgeGateGuard } from './age-gate.guard';

describe('AgeGateGuard', () => {
  let guard: AgeGateGuard;
  let router: Router;

  beforeEach(() => {
    localStorage.removeItem(AGE_GATE_STORAGE_KEY);
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [AgeGateGuard],
    });
    guard = TestBed.inject(AgeGateGuard);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    localStorage.removeItem(AGE_GATE_STORAGE_KEY);
  });

  it('redirects to 18+ disclaimer with returnUrl when unverified', () => {
    const result = guard.canActivate({} as any, { url: '/oln/home' } as any);
    expect(result instanceof UrlTree).toBeTrue();
    expect(router.serializeUrl(result as UrlTree)).toBe('/?returnUrl=%2Foln%2Fhome');
  });

  it('allows navigation after age confirmation is recorded', () => {
    AgeGateGuard.confirmAge();
    expect(AgeGateGuard.isAgeVerified()).toBeTrue();
    const result = guard.canActivate({} as any, { url: '/oln/home' } as any);
    expect(result).toBeTrue();
  });
});
