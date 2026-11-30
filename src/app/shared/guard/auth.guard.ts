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
import { map, Observable, take } from 'rxjs';
import {
  clearUserSession,
  isJwtExpired,
  readPersistedAppState,
} from '../configs/store';
import { isSafeInternalUrl } from './url-safety.helper';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate, CanActivateChild, CanLoad {
  constructor(private _store: Store, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> {
    return this.evaluateAuth(state.url);
  }

  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> {
    return this.evaluateAuth(state.url);
  }

  canLoad(
    route: Route,
    segments: UrlSegment[]
  ): Observable<boolean | UrlTree> {
    const targetUrl = '/' + segments.map((s) => s.path).join('/');
    return this.evaluateAuth(targetUrl);
  }

  private evaluateAuth(targetUrl: string): Observable<boolean | UrlTree> {
    return this._store.pipe(
      take(1),
      map((user: any) => {
        const storeToken = user?.state?.token || '';
        const hasStoreIdentity = !!(
          user?.state?.nickName ||
          user?.state?.id ||
          storeToken
        );
        const storeTokenExpired = !!storeToken && isJwtExpired(storeToken);

        let isAuthenticated = hasStoreIdentity && !storeTokenExpired;

        if (!isAuthenticated) {
          const persisted = readPersistedAppState();
          const persistedToken = persisted?.token || '';
          const persistedExpired =
            !!persistedToken && isJwtExpired(persistedToken);
          isAuthenticated =
            !!(persisted?.nickName || persisted?.id || persistedToken) &&
            !persistedExpired;

          if (storeTokenExpired || persistedExpired) {
            this._store.dispatch(clearUserSession());
          }
        }

        if (!isAuthenticated) {
          const queryParams = isSafeInternalUrl(targetUrl)
            ? { returnUrl: targetUrl }
            : undefined;
          return this.router.createUrlTree(['/oln/login'], { queryParams });
        }

        return true;
      })
    );
  }
}
