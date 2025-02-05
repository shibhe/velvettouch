import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'oln-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent {
  form: FormGroup;
  loader = false;
  message = '';

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      phoneNumber: new FormControl('', [
        Validators.required,
        Validators.pattern(/^(\+27|0)\d{9}/),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
    });
  }

  get f() {
    return this.form.controls;
  }

  submit() {
   // console.log('submit');
  }
}
