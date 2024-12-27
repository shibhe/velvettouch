import { Injectable, OnDestroy } from '@angular/core';
import {
  Resolve,
  RouterStateSnapshot,
  ActivatedRouteSnapshot,
} from '@angular/router';
import { map, Observable, of, Subject, takeUntil } from 'rxjs';
import { CommonService } from '../services';

@Injectable({
  providedIn: 'root',
})
export class GlobalResolver implements Resolve<any>, OnDestroy {
  private destroy$ = new Subject<void>();
  constructor(private service: CommonService) {}

  resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<any> {
    const paginator = {
      pageNumber: 1,
      pageSize: 25,
    };
    return this.service.getUsersList(paginator).pipe(
      takeUntil(this.destroy$),
      map((res) => {
        return {
          ...res,
          loader: false,
        };
      })
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
