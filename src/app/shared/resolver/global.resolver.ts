import { Injectable } from '@angular/core';
import {
  Resolve,
  RouterStateSnapshot,
  ActivatedRouteSnapshot,
} from '@angular/router';
import { map, Observable, of } from 'rxjs';
import { CommonService } from '../services';

@Injectable({
  providedIn: 'root',
})
export class GlobalResolver implements Resolve<any> {
  constructor(private service: CommonService) {}

  resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<any> {
    return this.service.getUsers().pipe(
      map((res) => {
        return {
          ...res,
        };
      })
    );
  }
}
