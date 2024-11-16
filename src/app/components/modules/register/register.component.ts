import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';

@Component({
  selector: 'oln-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  form: FormGroup;
  togglePassword = false;
  confirmTogglePassword = false;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group(
      {
        nickName: new FormControl('', [Validators.required]),
        type: new FormControl('', [Validators.required]),
        phoneNumber: new FormControl('', [
          Validators.required,
          Validators.pattern(/^(\+|0)/),
          Validators.minLength(10),
          Validators.maxLength(15)

        ]),
        password: new FormControl('', [Validators.required]),
        confirmPassword: new FormControl('', [Validators.required]),
        message: new FormControl('', [Validators.required])
      },
      { validator: this.confirmPasswordValidator }
    );
  }


  confirmPasswordValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    return password && confirmPassword && password.value !== confirmPassword.value
      ? { PasswordNoMatch: true }
      : null;
  };

 
  get nickName() {
    return this.form.get('nickName');
  }

  get type() {
    return this.form.get('type');
  }

  get phoneNumber() {
    return this.form.get('phoneNumber');
  }

  get password() {
    return this.form.get('password');
  }

  get confirmPassword() {
    return this.form.get('confirmPassword');
  }

  get message() {
    return this.form.get('message');
  }

  get f() {
    return this.form.controls;
  }

  // Toggle password visibility
  toggle() {
    this.togglePassword = !this.togglePassword;
  }

  confirmToggle() {
    this.confirmTogglePassword = !this.confirmTogglePassword;
  }

  // Register function
  register() {
    console.log(this.form);
  }
}
