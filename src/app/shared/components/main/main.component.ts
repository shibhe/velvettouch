import { Component } from '@angular/core';
import { homeMenu } from '../../model';
import { AuthService } from '../../services';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'oln-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
})
export class MainComponent {
  isLoggedIn$ = new BehaviorSubject<boolean>(false);
  homeMenu = homeMenu;

  constructor(public service: AuthService) {
    this.service.isLoggedIn.subscribe((value) => {
      console.log('auth', value);
      this.isLoggedIn$.next(value);
    });
  }
}
