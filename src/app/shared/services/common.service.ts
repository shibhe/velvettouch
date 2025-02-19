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
  params = new HttpParams();
  baseUrl: any;

  constructor(private http: HttpClient) {
    this.baseUrl = Config.baseUrl;
  }

  getUsers(
    paginator: any,
    keyword?: any,
    area?: string,
    city?: string,
    hair?: string,
    eye?: string,
    gender?: string
  ) {
    this.params = new HttpParams()
      .set('pageNumber', paginator?.pageNumber)
      .set('pageSize', paginator?.pageSize);
    if (keyword) this.params = this.params.set('keywork', keyword);
    if (city) this.params = this.params.set('city', city);
    if (area) this.params = this.params.set('area', area);
    if (hair) this.params = this.params.set('hair', hair);
    if (eye) this.params = this.params.set('eye', eye);
    if (gender) this.params = this.params.set('gender', gender);
    return this.http.get(`${this.baseUrl}User/users-list`, {
      params: this.params,
    });
  }

  getUsersList(paginator: any, keyword?: any) {
    this.params = new HttpParams()
      .set('pageNumber', paginator?.pageNumber)
      .set('pageSize', paginator?.pageSize);
    if (keyword) this.params = this.params.set('keywork', keyword);
    return this.http.get(`${this.baseUrl}User/user-list/search`, {
      params: this.params,
    });
  }

  getUserDetails(id: any) {
    return this.http.get(`${this.baseUrl}User/userDetails/${id}`);
  }

  getLoggedInUserDetails(id: any) {
    return this.http.get(`${this.baseUrl}User/details/${id}`);
  }

  login(payload: any) {
    return this.http.post(`${this.baseUrl}Auth/authenticate`, payload);
  }

  register(payload: any) {
    return this.http.post(`${this.baseUrl}User/register`, payload);
  }
}
