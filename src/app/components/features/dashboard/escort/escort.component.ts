import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'oln-escort',
  templateUrl: './escort.component.html',
  styleUrls: ['./escort.component.scss'],
})
export class EscortComponent {
  constructor(private activatedRoute: ActivatedRoute) {
    console.log('actived route', this.activatedRoute);
    // this.escortList = this.activatedRoute.snapshot.data['info']?.response;
    // this.loader = this.activatedRoute.snapshot.data['info'].loader;
  }
}
