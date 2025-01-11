import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonService } from '../../services';
import { Subject, takeUntil } from 'rxjs';
import { images } from '../../model';

@Component({
  selector: 'oln-cards',
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.scss'],
})
export class CardsComponent implements OnDestroy {
  message: any;
  image = images;
search($event: any) {
throw new Error('Method not implemented.');
}
  private destroy$ = new Subject<void>();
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
  id: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private service: CommonService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.id = params['id'];
      this.getUsers();
    });
  }

  getUsers() {
    this.service
      .getUsers(this.paginator, this.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (value: any) => {
          this.title = history?.state?.title;
          this.message = history?.state?.message;
          this.loader = false;
          this.items = value?.response;
        },
        (error) => {
          this.items = [];
          this.loader = false;
        }
      );
  }

  selectPageControl(event: any) {
    this.paginator.pageNumber = event;
    this.getUsers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
