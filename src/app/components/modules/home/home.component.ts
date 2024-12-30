import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { homeMenu } from 'src/app/shared/model/data';
import { CommonService } from 'src/app/shared/services';

@Component({
  selector: 'oln-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  escortList = [];
  homeMenu = homeMenu;
  loader = false;
  pages: any;
  currentPage: any;
  searchText: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private service: CommonService
  ) {
    this.escortList = this.activatedRoute.snapshot.data['info']?.response;
    this.pages = this.activatedRoute.snapshot.data['info']?.meta?.totalPages;
    this.currentPage =
      this.activatedRoute.snapshot.data['info']?.meta?.currentPage;
    this.loader = this.activatedRoute.snapshot.data['info']?.loader;
  }

  search(event: any) {
    this.loader = true;
    this.searchText = event;
    this.service
      .getUsersList(
        { pageSize: this.currentPage, pageNumber: this.currentPage },
        this.searchText
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (value: any) => {
          this.loader = false;
          this.escortList = value?.response;
        },
        (error) => {
          this.escortList = [];
          this.loader = false;
        }
      );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.unsubscribe();
  }
}
