import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { CommonService } from 'src/app/shared/services';

@Component({
  selector: 'oln-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  form: FormGroup;
  togglePassword = false;
  confirmTogglePassword = false;

  constructor(private fb: FormBuilder, private service: CommonService) {
    this.form = this.fb.group({
      nickName: new FormControl('', [Validators.required]),
      type: new FormControl('', [Validators.required]),
      phoneNumber: new FormControl('', [
        Validators.required,
        Validators.pattern(/^(\+|0)/),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
      password: new FormControl('', [Validators.required]),
      confirmPassword: new FormControl('', [
        Validators.required,
        this.confirmPasswordValidator,
      ]),
      message: new FormControl('', [Validators.required]),
      confirm: new FormControl('', [Validators.required]),
    });
  }

  confirmPasswordValidator: ValidatorFn = (
    control: AbstractControl
  ): ValidationErrors | null => {
    if (this.form) {
      const password = this.f['password']?.value;
      const confirmPassword = control.value;
      return password &&
        confirmPassword &&
        password.value !== confirmPassword.value
        ? { PasswordNoMatch: true }
        : null;
    }
    return null;
  };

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

  resultEvt(event: any) {
    this.form.get('confirm')?.setValue(event);
  }

  // Register function
  register() {
    console.log('value', this.form.value);
    this.service.register(this.form.value).subscribe(
      (value) => {
        console.log('response', value);
      },
      (error) => {
        console.log(error);
      }
    );
  }
}
