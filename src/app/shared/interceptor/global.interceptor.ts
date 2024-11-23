import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';

@Injectable()
export class GlobalInterceptor implements HttpInterceptor {
  token = '';
  constructor(private _store: Store) {
    this._store.subscribe((store: any) => { 
      this.token = store?.state?.token;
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
    return next.handle(req);
  }
}
