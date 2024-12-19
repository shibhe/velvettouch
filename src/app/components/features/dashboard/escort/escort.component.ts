import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { escortMenu } from 'src/app/shared/model/data';

@Component({
  selector: 'oln-escort',
  templateUrl: './escort.component.html',
  styleUrls: ['./escort.component.scss'],
})
export class EscortComponent {
  userDetailsForm: FormGroup;
  data = {
    phoneNumber: '',
    nickName: '',
    isActive: '',
  };
  isActive = true;
  escortMenu = escortMenu;
  isUpdate = false;

  constructor(private fb: FormBuilder, private _store: Store) {
    this._store.subscribe((store: any) => {
      this.data = {
        nickName: store.state.nickName,
        phoneNumber: store.state.phoneNumber,
        isActive: String(store.state.isActive).toLowerCase(),
      };
      console.log(this.data);
    });
    this.userDetailsForm = this.fb.group({
      nickname: [this.data.nickName, Validators.required],
      phoneNumber: [
        this.data.phoneNumber,
        [Validators.required, Validators.pattern(/^\d{10}$/)],
      ],
    });
  }

  onUpdate() {
    this.isUpdate = !this.isUpdate;
    if (this.userDetailsForm.valid) {
      console.log('Updated details:', this.userDetailsForm.value);
    }
  }

  sendRequest() {
    const phoneNumber = '+27686494265';
    const message =
      'Thank you for contacting one luxery nights! Please let us know how we can help you.';
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, '_blank');
  }

  // Toggle between active and inactive states
  toggleStatus(): void {
    this.isActive = !this.isActive;
  }
}
