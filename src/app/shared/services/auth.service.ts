import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import {
  clearUserSession,
  readPersistedAppState,
} from '../configs/store';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private loggedIn$ = new BehaviorSubject<boolean>(false);
  token = '';

  constructor(private _store: Store, private router: Router) {
    const persisted = readPersistedAppState();
    if (persisted?.token) {
      this.token = persisted.token;
      this.loggedIn$.next(true);
    }
  }

  set isLoggedIn(value: any) {
    this.loggedIn$.next(Boolean(value));
  }

  get isLoggedIn() {
    return this.loggedIn$.asObservable();
  }

  logout(): void {
    localStorage.removeItem('appState');
    sessionStorage.clear();
    this.token = '';
    this.loggedIn$.next(false);
    this._store.dispatch(clearUserSession());
    this.router.navigate(['/oln/home']);
  }
}
