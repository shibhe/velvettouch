import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateChild,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Store } from '@ngrx/store';
import { catchError, map, Observable, of, switchMap, take } from 'rxjs';
import { readPersistedAppState } from '../configs/store';
import { normalizeRoleType, RoleType } from '../model';
import { PremiumSubscriptionService } from '../services/premium-subscription.service';

/**
 * Guards routes that require a specific paid subscription feature entitlement.
 * Configure via route data: `{ requiredFeature: 'PRO_TOOLS' }`.
 * Staff (ADMIN / SUPER_USER) always bypass subscription paywalls.
 */
@Injectable({
  providedIn: 'root',
})
export class SubscriptionGuard implements CanActivate, CanActivateChild {
  constructor(
    private _store: Store,
    private subscriptionService: PremiumSubscriptionService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> {
    return this.evaluate(route);
  }

  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> {
    return this.evaluate(childRoute);
  }

  private evaluate(
    route: ActivatedRouteSnapshot
  ): Observable<boolean | UrlTree> {
    const requiredFeature = String(route.data?.['requiredFeature'] || '')
      .trim()
      .toUpperCase();
    if (!requiredFeature) {
      return of(true);
    }

    return this._store.pipe(
      take(1),
      switchMap((value: any) => {
        const storeState = value?.state;
        const role =
          normalizeRoleType(storeState?.role) ||
          normalizeRoleType(readPersistedAppState()?.role);

        if (role === RoleType.ADMIN || role === RoleType.SUPER_USER) {
          return of(true);
        }

        const cachedEntitlements: string[] = Array.isArray(
          storeState?.entitlements
        )
          ? storeState.entitlements
          : [];

        if (cachedEntitlements.includes(requiredFeature)) {
          return of(true);
        }

        return this.subscriptionService.checkEntitlement(requiredFeature).pipe(
          map((res) => {
            if (res?.success && res.response?.hasAccess) {
              return true;
            }
            this.subscriptionService.emitUpgradePrompt(
              res?.response || {
                featureKey: requiredFeature,
                hasAccess: false,
                currentTier: storeState?.subscriptionTier || 'FREE',
                requiredTier: 'PRO',
                upgradeMessage: `Upgrade your subscription to unlock ${requiredFeature.replace(
                  /_/g,
                  ' '
                )}.`,
              }
            );
            return this.router.createUrlTree(['/user/escort/billing']);
          }),
          catchError(() =>
            of(this.router.createUrlTree(['/user/escort/billing']))
          )
        );
      })
    );
  }
}
