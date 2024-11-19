import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { CommonService } from 'src/app/shared/services';

@Component({
  selector: 'oln-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  form: FormGroup;
  togglePassword = false;

  constructor(private fb: FormBuilder, private service: CommonService) {
    this.form = this.fb.group({
      password: new FormControl('', [Validators.required]),
      username: new FormControl('', [Validators.required]),
    });
  }

  login() {
    console.log('form', this.f);
    console.log('value', this.form.value);
    this.service.login(this.form.value).subscribe(
      (value) => {
        console.log('response', value);
      },
      (error) => {
        console.log(error);
      }
    );
  }

  toggle() {
    this.togglePassword = !this.togglePassword;
  }

  get f() {
    return this.form.controls;
  }
}
