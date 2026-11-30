import { Injectable, Optional } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { clearUserSession } from '../configs/store';
import { PremiumSubscriptionService } from '../services';

@Injectable()
export class GlobalInterceptor implements HttpInterceptor {
  token = '';
  constructor(
    private _store: Store,
    @Optional() private subscriptionService?: PremiumSubscriptionService
  ) {
    this._store.subscribe((store: any) => {
      this.token = store?.state?.token || '';
    });
  }

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    const modifiedReq = request.clone({
      setHeaders: {
        Authorization: `Bearer ${this.token}`,
      },
    });
    const req = this.token ? modifiedReq : request;
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err?.status === 401 && this.token) {
          this._store.dispatch(clearUserSession());
        }
        if (
          err?.status === 403 &&
          err?.error?.response?.requiredTier &&
          this.subscriptionService
        ) {
          this.subscriptionService.emitUpgradePrompt(err.error.response);
        }
        return throwError(() => err);
      })
    );
  }
}
