import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NavMenuService {
  getMainNavigationMenu(): Observable<any[]> {
    const menuItems = [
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
      {
        name: 'Scam alert',
        url: './safety',
        icon: 'bi bi-lightbulb',
        showTab: false,
      },
    ];
    return of(menuItems);
  }
}
