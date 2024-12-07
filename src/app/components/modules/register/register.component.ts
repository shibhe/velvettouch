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
import { Router } from '@angular/router';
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

  constructor(private fb: FormBuilder, private service: CommonService, private router: Router) {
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
      referralPhoneNumber: new FormControl(''),
      // message: new FormControl('', [Validators.required]),
      confirm: new FormControl('', [Validators.required]),
    });
  }

  confirmPasswordValidator: ValidatorFn = (
    control: AbstractControl
  ): ValidationErrors | null => {
    const password = this.form.get('password')?.value;
    const confirmPassword = control?.value;
    return password.value !== confirmPassword.value
      ? { PasswordNoMatch: true }
      : null;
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
    const route = `oln/disclaimer`
    const url = this.router.serializeUrl(
      this.router.createUrlTree([route])
    );
    window.open(url, '_blank');
  }

  // Register function
  register() {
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
