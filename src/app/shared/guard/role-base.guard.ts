import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateChild,
  CanLoad,
  Route,
  Router,
  RouterStateSnapshot,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, map, take } from 'rxjs';
import {
  clearUserSession,
  isJwtExpired,
  readPersistedAppState,
} from '../configs/store';
import {
  RolePermission,
  RoleType,
  getDefaultRouteForRole,
  getPermissionsForRole,
  normalizeRoleType,
} from '../model';

@Injectable({
  providedIn: 'root',
})
export class RoleBaseGuard implements CanActivate, CanActivateChild, CanLoad {
  constructor(private _store: Store, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> {
    return this.checkAccess(route.data);
  }

  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> {
    return this.checkAccess(childRoute.data);
  }

  canLoad(
    route: Route,
    segments: UrlSegment[]
  ): Observable<boolean | UrlTree> {
    return this.checkAccess(route.data);
  }

  private checkAccess(
    routeData?: Record<string, any>
  ): Observable<boolean | UrlTree> {
    const allowedRoles: RoleType[] = (routeData?.['roles'] || [])
      .map((r: string) => normalizeRoleType(r))
      .filter((r: RoleType | null): r is RoleType => r !== null);

    const requiredPermissions: RolePermission[] =
      routeData?.['permissions'] || [];

    const requireActiveAccount = !!routeData?.['requireActiveAccount'];

    return this._store.pipe(
      take(1),
      map((value: any) => {
        const storeState = value?.state;
        const storeToken = storeState?.token || '';
        if (storeToken && isJwtExpired(storeToken)) {
          this._store.dispatch(clearUserSession());
          return this.router.createUrlTree(['/oln/login']);
        }

        let userRole = normalizeRoleType(storeState?.role);
        let isActiveFlag =
          storeState?.isActive === true ||
          String(storeState?.isActive || '').toLowerCase() === 'true';

        if (!userRole) {
          const persisted = readPersistedAppState();
          if (persisted?.token && isJwtExpired(persisted.token)) {
            this._store.dispatch(clearUserSession());
            return this.router.createUrlTree(['/oln/login']);
          }
          userRole = normalizeRoleType(persisted?.role);
          isActiveFlag =
            persisted?.isActive === true ||
            String(persisted?.isActive || '').toLowerCase() === 'true';
        }

        if (!userRole) {
          return this.router.createUrlTree(['/oln/login']);
        }

        if (
          requireActiveAccount &&
          !isActiveFlag &&
          userRole !== RoleType.ADMIN &&
          userRole !== RoleType.SUPER_USER
        ) {
          const fallback = getDefaultRouteForRole(userRole);
          return this.router.createUrlTree([`/${fallback}`]);
        }

        const roleAllowed =
          allowedRoles.length === 0 || allowedRoles.includes(userRole);

        const userPermissions = getPermissionsForRole(userRole);
        const permissionAllowed =
          requiredPermissions.length === 0 ||
          requiredPermissions.every((perm) => userPermissions.includes(perm));

        if (roleAllowed && permissionAllowed) {
          return true;
        }

        const fallback = getDefaultRouteForRole(userRole);
        return this.router.createUrlTree([`/${fallback}`]);
      })
    );
  }
}
