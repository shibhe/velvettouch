import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateChild,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { sanitizeReturnUrl } from './url-safety.helper';

export const AGE_GATE_STORAGE_KEY = 'oln_age_verified_18';
const AGE_GATE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

@Injectable({
  providedIn: 'root',
})
export class AgeGateGuard implements CanActivate, CanActivateChild {
  constructor(private router: Router) {}

  static isAgeVerified(): boolean {
    try {
      const raw = localStorage.getItem(AGE_GATE_STORAGE_KEY);
      if (!raw) {
        return false;
      }
      const parsed = JSON.parse(raw);
      if (!parsed?.confirmed || !parsed?.timestamp) {
        return false;
      }
      return Date.now() - Number(parsed.timestamp) < AGE_GATE_TTL_MS;
    } catch {
      return false;
    }
  }

  static confirmAge(): void {
    localStorage.setItem(
      AGE_GATE_STORAGE_KEY,
      JSON.stringify({ confirmed: true, timestamp: Date.now() })
    );
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    return this.evaluate(state.url);
  }

  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | UrlTree {
    return this.evaluate(state.url);
  }

  private evaluate(returnUrl: string): boolean | UrlTree {
    if (AgeGateGuard.isAgeVerified()) {
      return true;
    }
    const safeUrl = sanitizeReturnUrl(returnUrl, '/oln/home');
    return this.router.createUrlTree(['/'], {
      queryParams: { returnUrl: safeUrl },
    });
  }
}
