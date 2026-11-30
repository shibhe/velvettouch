import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Store } from '@ngrx/store';
import { map, Observable, take } from 'rxjs';
import { isJwtExpired, readPersistedAppState } from '../configs/store';
import { getDefaultRouteForRole, normalizeRoleType } from '../model';

/**
 * Prevents already-authenticated users from visiting guest-only pages
 * (login, register, forgot-password) and redirects them cleanly to their dashboard.
 */
@Injectable({
  providedIn: 'root',
})
export class GuestOnlyGuard implements CanActivate {
  constructor(private _store: Store, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> {
    return this._store.pipe(
      take(1),
      map((value: any) => {
        const storeState = value?.state;
        const storeToken = storeState?.token || '';
        let activeRole =
          storeToken && !isJwtExpired(storeToken)
            ? normalizeRoleType(storeState?.role)
            : null;

        if (!activeRole) {
          const persisted = readPersistedAppState();
          if (persisted?.token && !isJwtExpired(persisted.token)) {
            activeRole = normalizeRoleType(persisted.role);
          }
        }

        if (activeRole) {
          const defaultRoute = getDefaultRouteForRole(activeRole);
          return this.router.createUrlTree([`/${defaultRoute}`]);
        }

        return true;
      })
    );
  }
}
