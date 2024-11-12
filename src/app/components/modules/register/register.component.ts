import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { confirmPasswordValidator } from 'src/app/shared/validators';

@Component({
  selector: 'oln-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group(
      {
        nickName: new FormControl('', [Validators.required]),
        type: new FormControl('', [Validators.required]),
        phoneNumber: new FormControl('', [Validators.required]),
        password: new FormControl('', [Validators.required]),
        confirmPassword: new FormControl('', [Validators.required]),
        message: new FormControl('', [Validators.required]),
      },
      { validator: confirmPasswordValidator }
    );
  }

  get f() {
    return this.form.controls;
  }

  register() {
    console.log(this.form);
  }
}
