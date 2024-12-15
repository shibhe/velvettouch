import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from '../../services';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'oln-cards',
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.scss'],
})
export class CardsComponent implements OnDestroy {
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

  constructor(
    private activatedRoute: ActivatedRoute,
    private service: CommonService,
    private router: Router
  ) {
    this.activatedRoute.params.subscribe((params) => {
      const id = params['id'];
      this.service
        .getUsers(this.paginator, id)
        .pipe(takeUntil(this.destroy$))
        .subscribe(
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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
