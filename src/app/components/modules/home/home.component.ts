import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { homeMenu } from 'src/app/shared/model/data';

@Component({
  selector: 'oln-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  escortList = [];
  homeMenu = homeMenu;
  loader = false;
  pages: any;
  currentPage: any;

  constructor(private activatedRoute: ActivatedRoute) {
    this.escortList = this.activatedRoute.snapshot.data['info']?.response;
    this.pages = this.activatedRoute.snapshot.data['info']?.meta?.totalPages;
    this.currentPage =
      this.activatedRoute.snapshot.data['info']?.meta?.currentPage;
    this.loader = this.activatedRoute.snapshot.data['info']?.loader;
  }

  search(event: any) {
    console.log('search', event);
  }
}
