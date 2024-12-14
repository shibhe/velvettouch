import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';
import { action } from '../configs/store';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private loggedIn$ = new BehaviorSubject<boolean>(false);
  token = '';

  constructor(private _store: Store) {
    const savedToken = localStorage.getItem('appState');
    console.log('sa', savedToken)
   if (savedToken) {
      this.token = savedToken;
      this.loggedIn$.next(this.token ? true : false);
   }
  }

  get isLoggedIn() {
    return this.loggedIn$.asObservable();
  }

  logout() {
    localStorage.clear();
    sessionStorage.clear();
    this._store.dispatch(
      action({
        token: '',
        nickName: '',
        phoneNumber: '',
        role: '',
        id: '',
        isActive: false,
      })
    );
  }
}
