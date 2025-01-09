import { Component, Input } from '@angular/core';
import { AuthService } from 'src/app/shared/services';

@Component({
  selector: 'oln-escorts-dashboard',
  templateUrl: './escorts-dashboard.component.html',
  styleUrls: ['./escorts-dashboard.component.scss'],
})
export class EscortsDashboardComponent {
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
