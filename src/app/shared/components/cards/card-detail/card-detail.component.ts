import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { images } from 'src/app/shared/model';
import { CommonService } from 'src/app/shared/services';

@Component({
  selector: 'oln-card-detail',
  templateUrl: './card-detail.component.html',
  styleUrls: ['./card-detail.component.scss'],
})
export class CardDetailComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  image = images;
  title = '';
  reviewForm: FormGroup;
  stars = Array(5).fill(0);
  rating = 0;
  loader = true;
  starrs = Array(5).fill(0);
  customerRating = 0;
  data: any;
  imgSrc: any;
  message = '';

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private service: CommonService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      const id = params['id'];
      this.service
        .getUserDetails(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe(
          (value: any) => {
            this.title = history?.state?.title;
            this.message = history?.state?.message;
            this.loader = false;
            this.data = value?.response;
          },
          (error) => {
            //this.router.navigate(['../home']);
          }
        );
    });
    // Initialize the form group with form controls
    this.reviewForm = this.fb.group({
      name: [''],
      email: [''],
      date: [''],
      review: [''],
      customerReview: [''],
    });
  }

  rateExperience(rating: number): void {
    this.rating = rating;
  }
  customerReview(customerRating: number): void {
    this.customerRating;
  }

  showPic(event: any) {
    const imgElem = event.target;
    var target = event.target || event.srcElement || event.currentTarget;
    var srcAttr = target.attributes.src;
    this.imgSrc = srcAttr.nodeValue;
  }

  onSubmit(): void {
    if (this.reviewForm.valid) {
      const formData = {
        ...this.reviewForm.value,
        rating: this.rating,
        customerRating: this.customerRating,
      };
      // Here, you can send the data to your server or display a success message
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
