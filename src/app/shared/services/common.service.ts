import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Config } from '../configs/app-config';
import { Store } from '@ngrx/store';
import { action, initialState } from '../configs/store';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  private loggedIn$ = new BehaviorSubject<boolean>(false);
  token = '';
  params = new HttpParams();
  baseUrl: any;
  constructor(private http: HttpClient, private _store: Store) {
    this.baseUrl = Config.baseUrl;
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
      this.token = savedToken;
      this.loggedIn$.next(true);
    }
  }

  getUsers(paginator: any) {
    this.params = new HttpParams()
      .set('pageNumber', paginator?.pageNumber)
      .set('pageSize', paginator?.pageSize);
    return this.http.get(`${this.baseUrl}User/users-list`, {
      params: this.params,
    });
  }

  getUserDetails(id: any) {
    return this.http.get(`${this.baseUrl}User/userDetails/${id}`);
  }

  login(payload: any) {
    return this.http.post(`${this.baseUrl}Auth/authenticate`, payload);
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

  register(payload: any) {
    return this.http.post(`${this.baseUrl}User/register`, payload);
  }
}
