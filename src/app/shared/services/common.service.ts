import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Config } from '../configs/app-config';
import { Store } from '@ngrx/store';
import { action, initialState } from '../configs/store';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  params = new HttpParams();
  baseUrl: any;
  constructor(private http: HttpClient, private _store: Store) {
    this.baseUrl = Config.baseUrl;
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
      })
    );
  }

  register(payload: any) {
    return this.http.post(`${this.baseUrl}User/register`, payload);
  }
}
