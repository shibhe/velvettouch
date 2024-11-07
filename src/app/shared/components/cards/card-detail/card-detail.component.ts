import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule } from '@angular/forms';

@Component({
  selector: 'oln-card-detail',
  templateUrl: './card-detail.component.html',
  styleUrls: ['./card-detail.component.scss']
})



export class CardDetailComponent {

  reviewForm: FormGroup;
    stars = Array(5).fill(0); 
    rating = 0; 

    
    starrs = Array(5).fill(0); 
    customerRating = 0;

  constructor(private fb:FormBuilder){
      // Initialize the form group with form controls
      this.reviewForm = this.fb.group({
        name: [''],
        email: [''],
        date: [''],
        review: [''],
        customerReview:['']
      });
  }

  rateExperience(rating: number): void {
    this.rating = rating; 
  }
  customerReview(customerRating:number):void{
    this.customerRating;
  }

  onSubmit(): void {
    if (this.reviewForm.valid) {
      const formData = { ...this.reviewForm.value, rating: this.rating,customerRating: this.customerRating };
      console.log('Review Submitted:', formData);
      // Here, you can send the data to your server or display a success message
    }
  }

}

