import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'oln-escort',
  templateUrl: './escort.component.html',
  styleUrls: ['./escort.component.scss'],
})


export class EscortComponent {
  userDetailsForm: FormGroup;

  constructor(private activatedRoute: ActivatedRoute,private fb: FormBuilder) {
    console.log('actived route', this.activatedRoute,);
    // this.escortList = this.activatedRoute.snapshot.data['info']?.response;
    // this.loader = this.activatedRoute.snapshot.data['info'].loader;
    this.userDetailsForm = this.fb.group({
      nickname: ['Nick name', Validators.required],
      phoneNumber: ['011111111', [Validators.required, Validators.pattern(/^\d{10}$/)]]
    });
  }
  nickname: string = 'nickname'; 

  onUpdate() {
    if (this.userDetailsForm.valid) {
      console.log('Updated details:', this.userDetailsForm.value);
    }
  }

  sendRequest() {
    // Logic to send the activation request
    console.log('Send activation request clicked!');
  }
  isActive: boolean = false; // Default state: inactive

  // Toggle between active and inactive states
  toggleStatus(): void {
    this.isActive = !this.isActive;
  }
}
