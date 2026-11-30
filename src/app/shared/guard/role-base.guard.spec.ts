import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { RolePermission, RoleType } from '../model';
import { RoleBaseGuard } from './role-base.guard';

describe('RoleBaseGuard', () => {
  let router: Router;

  function createGuardWithRole(role: string) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        RoleBaseGuard,
        { provide: Store, useValue: of({ state: { role } }) },
      ],
    });
    router = TestBed.inject(Router);
    return TestBed.inject(RoleBaseGuard);
  }

  afterEach(() => {
    localStorage.removeItem('appState');
  });

  it('allows ADMIN user onto admin routes', (done) => {
    const guard = createGuardWithRole(RoleType.ADMIN);
    const obs = guard.canActivate(
      { data: { roles: [RoleType.SUPER_USER, RoleType.ADMIN] } } as any,
      {} as any
    ) as any;

    obs.subscribe((result: boolean | UrlTree) => {
      expect(result).toBeTrue();
      done();
    });
  });

  it('redirects ESCORT user away from admin routes to user/escort', (done) => {
    const guard = createGuardWithRole(RoleType.ESCORT);
    const obs = guard.canActivate(
      {
        data: {
          roles: [RoleType.SUPER_USER, RoleType.ADMIN],
          permissions: [RolePermission.MANAGE_USERS],
        },
      } as any,
      {} as any
    ) as any;

    obs.subscribe((result: boolean | UrlTree) => {
      expect(result instanceof UrlTree).toBeTrue();
      expect(router.serializeUrl(result as UrlTree)).toBe('/user/escort');
      done();
    });
  });
});
