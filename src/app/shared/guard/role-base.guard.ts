import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateChild,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RoleBaseGuard implements CanActivate {
  userRole = '';
  constructor(private _store: Store) {
    this._store.subscribe((value: any) => {
      this.userRole = value?.state?.role;
    });
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    const roles: any[] = route.data['roles'];
    return roles.includes(this.userRole?.toUpperCase());
  }
}
