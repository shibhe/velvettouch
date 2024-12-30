import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NavMenuService {
  getMainNavigationMenu(): Observable<any[]> {
    const menuItems = [
      {
        name: 'Dashboard',
        url: './user',
        icon: 'bi bi-grid',
        showTab: true,
      },
      {
        name: 'Profile',
        url: './user/profile',
        icon: 'bi bi-person',
        showTab: true,
      },
      {
        name: 'Users',
        url: './user/users',
        icon: 'bi bi-people',
        showTab: true,
      },
      {
        name: 'Reviews',
        url: './user/review',
        icon: 'bi bi-card-list',
        showTab: true,
      },
      {
        name: 'Register',
        url: './register',
        icon: 'bi bi-plus-circle',
        showTab: false,
      },
      {
        name: 'Login',
        url: './login',
        icon: 'bi bi-person',
        showTab: false,
      },
      {
        name: 'Girls available now',
        url: './escorts',
        param: 'availablenow',
        title: 'Available now in: Johannesburg - Durban - Pretoria - Witbank',
        icon: 'bi bi-circle-fill',
        showTab: false,
      },
      {
        name: 'Disclaimer',
        url: './disclaimer',
        icon: 'bi bi-card-list',
        showTab: false,
      },
      {
        name: 'Contact us',
        url: './contact-us',
        icon: 'bi bi-telephone',
        showTab: false,
      },
    ];
    return of(menuItems);
  }
}
