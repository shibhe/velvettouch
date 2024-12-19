import { Component } from '@angular/core';
import { homeMenu, NavMenuService } from '../../model';
import { AuthService } from '../../services';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'oln-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
})
export class MainComponent {
  isLoggedIn$ = new BehaviorSubject<any>(false);
  isLoggedIn = false;
  menuItems: any[] = [];

  constructor(
    public service: AuthService,
    private navMenuService: NavMenuService
  ) {
    this.service.isLoggedIn.subscribe((value: any) => {
      this.isLoggedIn = value;
      this.isLoggedIn$.next(value);
      this.menuItems = [];
      this.getMenuItems();
    });
  }

  getMenuItems() {
    this.navMenuService.getMainNavigationMenu().subscribe((items) => {
      items.forEach((value) => {
        this.menuItems.push(value);
      });
    });
  }
}
