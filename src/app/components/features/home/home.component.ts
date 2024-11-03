import { Component } from '@angular/core';

@Component({
  selector: 'oln-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  escortList = [
    {
      id: 1,
      name: 'Joseph Sibiya',
      image: 'assets/img/portfolio/app-1.jpg',
      phoneNumber: '+27 72 382 9384',
      city: 'Centurion',
    },
    {
      id: 4,
      name: 'Joseph Sibiya',
      image: 'assets/img/portfolio/app-1.jpg',
      phoneNumber: '+27 72 382 9384',
      city: 'Centurion',
    },
    {
      id: 6,
      name: 'Joseph Sibiya 1',
      image: 'assets/img/portfolio/app-1.jpg',
      phoneNumber: '+27 72 382 9384',
      city: 'Centurion',
    },
    {
      id: 2,
      name: 'Joseph Sibiya 2',
      image: 'assets/img/portfolio/app-1.jpg',
      phoneNumber: '+27 72 382 9384',
      city: 'Centurion',
    },
    {
      id: 3,
      name: 'Joseph Sibiya 3',
      image: 'assets/img/portfolio/app-1.jpg',
      phoneNumber: '+27 72 382 9384',
      city: 'Centurion',
    },
  ];
}
