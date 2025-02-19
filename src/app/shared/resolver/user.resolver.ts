import { Injectable } from '@angular/core';
import {
  Router,
  Resolve,
  RouterStateSnapshot,
  ActivatedRouteSnapshot,
} from '@angular/router';
import { map, Observable, of } from 'rxjs';
import { CommonService } from '../services';
import { Store } from '@ngrx/store';

@Injectable({
  providedIn: 'root',
})
export class UserResolver implements Resolve<boolean> {
  userId: any;
  state: any;
  constructor(private service: CommonService, private _store: Store) {
    this._store.subscribe((store: any) => {
      this.state = store?.state;
      this.userId = store?.state?.id;
    });
  }

  resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<any> {
    return this.service.getLoggedInUserDetails(this.userId).pipe(
      map((res: any) => {
        return {
          ...res?.response,
          ...this.state,
          loader: false,
        };
      })
    );
  }
}
