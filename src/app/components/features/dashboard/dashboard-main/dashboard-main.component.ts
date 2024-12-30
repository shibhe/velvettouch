import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'oln-dashboard-main',
  templateUrl: './dashboard-main.component.html',
  styleUrls: ['./dashboard-main.component.scss'],
})
export class DashboardMainComponent implements OnInit {
  user = {};

  constructor(private store: Store) {
    this.store.subscribe((user: any) => {
      console.log('user', user);
      this.user = user?.state;
    });
  }
  ngOnInit(): void {}
}
