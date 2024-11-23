import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Config } from '../configs/app-config';

@Injectable({
  providedIn: 'root',
})
export class CommonService {
  params = new HttpParams();
  baseUrl: any;
  constructor(private http: HttpClient) {
    this.baseUrl = Config.baseUrl;
  }

  getUsers(paginator: any) {
    this.params = new HttpParams()
      .set('pageNumber', paginator?.pageNumber)
      .set('pageSize', paginator?.pageSize);
    return this.http.get(`${this.baseUrl}User/getPaginatedUsers`, {
      params: this.params,
    });
  }

  getUserDetails(id: any) {
    return this.http.get(`${this.baseUrl}User/userDetails/${id}`);
  }

  login(payload: any) {
    return this.http.post(`${this.baseUrl}User/authenticate`, payload);
  }

  register(payload: any) {
    return this.http.post(`${this.baseUrl}User/register`, payload);
  }
}
