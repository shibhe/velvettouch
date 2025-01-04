import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'oln-dashboard-main',
  templateUrl: './dashboard-main.component.html',
  styleUrls: ['./dashboard-main.component.scss'],
})
export class DashboardMainComponent implements OnInit {
  user: any = null;

  constructor(private store: Store) {
    this.store.subscribe((user: any) => {
      this.user = user?.state;
      console.log('user', this.user)
    });
  }
  ngOnInit(): void {}
}
