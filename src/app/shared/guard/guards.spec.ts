import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Route,
  Router,
  RouterStateSnapshot,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of, firstValueFrom } from 'rxjs';
import {
  AgeGateGuard,
  AGE_GATE_STORAGE_KEY,
  AuthGuard,
  GuestOnlyGuard,
  isSafeInternalUrl,
  RoleBaseGuard,
  sanitizeReturnUrl,
  SubscriptionGuard,
  UnsavedChangesGuard,
} from './index';
import { clearUserSession, APP_STATE_STORAGE_KEY } from '../configs/store';
import { RoleType } from '../model';
import { PremiumSubscriptionService } from '../services/premium-subscription.service';

function makeJwt(expOffsetSeconds: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: '42',
      exp: Math.floor(Date.now() / 1000) + expOffsetSeconds,
    })
  );
  return `${header}.${payload}.sig`;
}

describe('Phase 15A Guards & URL Safety Suite', () => {
  beforeEach(() => {
    localStorage.removeItem(APP_STATE_STORAGE_KEY);
    localStorage.removeItem(AGE_GATE_STORAGE_KEY);
  });

  afterEach(() => {
    localStorage.removeItem(APP_STATE_STORAGE_KEY);
    localStorage.removeItem(AGE_GATE_STORAGE_KEY);
  });

  describe('URL Safety Helper', () => {
    it('accepts valid internal paths and rejects open redirects or script URLs', () => {
      expect(isSafeInternalUrl('/oln/home')).toBeTrue();
      expect(isSafeInternalUrl('/user/escort/messages?tab=1')).toBeTrue();
      expect(isSafeInternalUrl('//evil.com')).toBeFalse();
      expect(isSafeInternalUrl('/\\evil.com')).toBeFalse();
      expect(isSafeInternalUrl('https://evil.com')).toBeFalse();
      expect(isSafeInternalUrl('/oln/javascript:alert(1)')).toBeFalse();
      expect(sanitizeReturnUrl('//evil.com', '/oln/home')).toBe('/oln/home');
      expect(sanitizeReturnUrl('/oln/top-rated', '/oln/home')).toBe(
        '/oln/top-rated'
      );
    });
  });

  describe('AuthGuard', () => {
    it('allows valid authenticated user on canActivate, canActivateChild, and canLoad', async () => {
      const storeSpy = {
        pipe: () =>
          of({
            state: {
              token: makeJwt(3600),
              nickName: 'Zara',
              role: RoleType.ESCORT,
              id: 7,
            },
          }),
        dispatch: jasmine.createSpy('dispatch'),
      };

      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
        providers: [{ provide: Store, useValue: storeSpy }],
      });

      const guard = TestBed.inject(AuthGuard);
      const state = { url: '/user/escort/overview' } as RouterStateSnapshot;
      const route = {} as ActivatedRouteSnapshot;

      expect(await firstValueFrom(guard.canActivate(route, state))).toBeTrue();
      expect(
        await firstValueFrom(guard.canActivateChild(route, state))
      ).toBeTrue();
      expect(
        await firstValueFrom(
          guard.canLoad({} as Route, [new UrlSegment('user', {})])
        )
      ).toBeTrue();
      expect(storeSpy.dispatch).not.toHaveBeenCalled();
    });

    it('clears expired JWT session and redirects to /oln/login with safe returnUrl', async () => {
      const storeSpy = {
        pipe: () =>
          of({
            state: {
              token: makeJwt(-120),
              nickName: 'ExpiredUser',
              role: RoleType.ESCORT,
              id: 7,
            },
          }),
        dispatch: jasmine.createSpy('dispatch'),
      };

      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
        providers: [{ provide: Store, useValue: storeSpy }],
      });

      const guard = TestBed.inject(AuthGuard);
      const router = TestBed.inject(Router);
      const res = await firstValueFrom(
        guard.canActivate(
          {} as ActivatedRouteSnapshot,
          { url: '/user/escort/messages' } as RouterStateSnapshot
        )
      );

      expect(storeSpy.dispatch).toHaveBeenCalledWith(clearUserSession());
      expect(res instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(res as UrlTree)).toBe(
        '/oln/login?returnUrl=%2Fuser%2Fescort%2Fmessages'
      );
    });
  });

  describe('RoleBaseGuard', () => {
    it('blocks ESCORT from canLoad on admin lazy module and redirects to escort dashboard', async () => {
      const storeSpy = {
        pipe: () =>
          of({
            state: {
              token: makeJwt(3600),
              role: RoleType.ESCORT,
              isActive: true,
            },
          }),
        dispatch: jasmine.createSpy('dispatch'),
      };

      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
        providers: [{ provide: Store, useValue: storeSpy }],
      });

      const guard = TestBed.inject(RoleBaseGuard);
      const router = TestBed.inject(Router);
      const adminRoute: Route = {
        path: 'admin',
        data: { roles: [RoleType.ADMIN, RoleType.SUPER_USER] },
      };

      const res = await firstValueFrom(
        guard.canLoad(adminRoute, [new UrlSegment('admin', {})])
      );
      expect(res instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(res as UrlTree)).toBe('/user/escort');
    });

    it('allows ADMIN on admin lazy module canLoad', async () => {
      const storeSpy = {
        pipe: () =>
          of({
            state: {
              token: makeJwt(3600),
              role: RoleType.ADMIN,
              isActive: true,
            },
          }),
        dispatch: jasmine.createSpy('dispatch'),
      };

      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
        providers: [{ provide: Store, useValue: storeSpy }],
      });

      const guard = TestBed.inject(RoleBaseGuard);
      const adminRoute: Route = {
        path: 'admin',
        data: { roles: [RoleType.ADMIN, RoleType.SUPER_USER] },
      };

      const res = await firstValueFrom(
        guard.canLoad(adminRoute, [new UrlSegment('admin', {})])
      );
      expect(res).toBeTrue();
    });
  });

  describe('AgeGateGuard', () => {
    it('sanitizes malicious returnUrl when unverified', () => {
      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
      });
      const guard = TestBed.inject(AgeGateGuard);
      const router = TestBed.inject(Router);

      const res = guard.canActivate(
        {} as ActivatedRouteSnapshot,
        { url: '//evil.com' } as RouterStateSnapshot
      );
      expect(res instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(res as UrlTree)).toBe(
        '/?returnUrl=%2Foln%2Fhome'
      );
    });
  });

  describe('GuestOnlyGuard', () => {
    it('redirects logged-in VIP users away from /oln/login to their dashboard', async () => {
      const storeSpy = {
        pipe: () =>
          of({
            state: {
              token: makeJwt(3600),
              role: RoleType.VIP,
            },
          }),
      };

      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
        providers: [{ provide: Store, useValue: storeSpy }],
      });

      const guard = TestBed.inject(GuestOnlyGuard);
      const router = TestBed.inject(Router);
      const res = await firstValueFrom(
        guard.canActivate(
          {} as ActivatedRouteSnapshot,
          { url: '/oln/login' } as RouterStateSnapshot
        )
      );
      expect(res instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(res as UrlTree)).toBe('/user/escort/vip-lounge');
    });

    it('allows guests to access /oln/login', async () => {
      const storeSpy = {
        pipe: () => of({ state: { token: '', role: '' } }),
      };

      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
        providers: [{ provide: Store, useValue: storeSpy }],
      });

      const guard = TestBed.inject(GuestOnlyGuard);
      const res = await firstValueFrom(
        guard.canActivate(
          {} as ActivatedRouteSnapshot,
          { url: '/oln/login' } as RouterStateSnapshot
        )
      );
      expect(res).toBeTrue();
    });
  });

  describe('SubscriptionGuard', () => {
    it('redirects to billing and emits upgrade prompt when entitlement is missing', async () => {
      const storeSpy = {
        pipe: () =>
          of({
            state: {
              role: RoleType.ESCORT,
              subscriptionTier: 'FREE',
              entitlements: [],
            },
          }),
      };
      const subSpy = {
        checkEntitlement: jasmine.createSpy('checkEntitlement').and.returnValue(
          of({
            success: true,
            response: {
              featureKey: 'INCOME_LEDGER',
              hasAccess: false,
              currentTier: 'FREE',
              requiredTier: 'ELITE',
              upgradeMessage: 'Upgrade to Elite',
            },
          })
        ),
        emitUpgradePrompt: jasmine.createSpy('emitUpgradePrompt'),
      };

      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
        providers: [
          { provide: Store, useValue: storeSpy },
          { provide: PremiumSubscriptionService, useValue: subSpy },
        ],
      });

      const guard = TestBed.inject(SubscriptionGuard);
      const router = TestBed.inject(Router);
      const route = {
        data: { requiredFeature: 'INCOME_LEDGER' },
      } as unknown as ActivatedRouteSnapshot;

      const res = await firstValueFrom(
        guard.canActivate(route, {} as RouterStateSnapshot)
      );
      expect(subSpy.emitUpgradePrompt).toHaveBeenCalled();
      expect(res instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(res as UrlTree)).toBe('/user/escort/billing');
    });
  });

  describe('UnsavedChangesGuard', () => {
    it('allows clean components and prompts window.confirm on dirty components', () => {
      TestBed.configureTestingModule({});
      const guard = TestBed.inject(UnsavedChangesGuard);

      expect(guard.canDeactivate({ hasUnsavedChanges: () => false })).toBeTrue();

      const confirmSpy = spyOn(window, 'confirm').and.returnValue(false);
      expect(guard.canDeactivate({ hasUnsavedChanges: () => true })).toBeFalse();
      expect(confirmSpy).toHaveBeenCalled();
    });
  });
});
