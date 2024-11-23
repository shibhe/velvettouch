import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'oln-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  escortList = [];
  loader = true;

  constructor(private activatedRoute: ActivatedRoute) {
    this.escortList = this.activatedRoute.snapshot.data['info']?.response;
    this.loader = this.activatedRoute.snapshot.data['info'].loader;
  }
}
