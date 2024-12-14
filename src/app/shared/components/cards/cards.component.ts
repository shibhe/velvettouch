import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from '../../services';

@Component({
  selector: 'oln-cards',
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.scss'],
})
export class CardsComponent {
  items: any[] = [];
  paginator = {
    pageNumber: 1,
    pageSize: 25,
  };
  pages: any;
  currentPage: any;
  loader = true;
  data: any;
  title = '';

  constructor(
    private activatedRoute: ActivatedRoute,
    private service: CommonService,
    private router: Router
  ) {
    this.activatedRoute.params.subscribe((params) => {
      const id = params['id'];
      this.service.getUsers(this.paginator, id).subscribe(
        (value: any) => {
          this.title = history?.state?.title;
          this.loader = false;
          this.items = value?.response;
        },
        (error) => {
          //this.router.navigate(['../home']);
        }
      );
    });
  }

  selectPageControl(event: any) {
    console.log(event);
  }
}
