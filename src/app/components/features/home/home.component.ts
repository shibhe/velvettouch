import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'oln-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  escortList = [];

  constructor(private activatedRoute: ActivatedRoute) {
    console.log('activatedRoute', this.activatedRoute.snapshot);
    this.escortList = this.activatedRoute.snapshot.data['info'].data;
  }
}
