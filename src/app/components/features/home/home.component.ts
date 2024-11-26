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
  pages: any;
  currentPage: any;

  constructor(private activatedRoute: ActivatedRoute) {
    console.log(this.activatedRoute.snapshot.data['info'])
    this.escortList = this.activatedRoute.snapshot.data['info']?.response;
    this.pages =  this.activatedRoute.snapshot.data['info'].meta?.totalPages
    this.currentPage =  this.activatedRoute.snapshot.data['info'].meta?.currentPage
    this.loader = this.activatedRoute.snapshot.data['info'].loader;
  }
}
