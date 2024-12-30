import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';
import { action } from '../configs/store';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private loggedIn$ = new BehaviorSubject<boolean>(false);
  token = '';

  constructor(private _store: Store, private router: Router) {
    const savedToken = localStorage.getItem('appState');
    if (savedToken) {
      this.token = savedToken;
      this.loggedIn$.next(this.token ? true : false);
    }
  }

  set isLoggedIn(value: any) {
    this.loggedIn$.next(value ? true : false);
  }

  get isLoggedIn() {
    return this.loggedIn$.asObservable();
  }

  logout() {
    localStorage.clear();
    sessionStorage.clear();
    this.loggedIn$.next(false);
    this._store.dispatch(
      action({
        token: '',
        nickName: '',
        phoneNumber: '',
        role: '',
        id: '',
        isActive: false,
        userType: '',
      })
    );
    this.router.navigate(['./oln/home']);
  }
}
