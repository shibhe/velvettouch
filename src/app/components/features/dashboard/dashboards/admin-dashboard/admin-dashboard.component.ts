import { Component, Input } from '@angular/core';
import { AuthService } from 'src/app/shared/services';

@Component({
  selector: 'oln-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
})
export class AdminDashboardComponent {
  _user = null;
  isLoggedIn = true;
  @Input() isActive = false;
  @Input() set user(value: any) {
    this._user = value;
  }

  get user() {
    return this._user;
  }

  constructor(private authService: AuthService) {}

  logout() {
    this.authService.logout();
  }
}
