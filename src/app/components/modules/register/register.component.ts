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
import { Regex } from 'src/app/shared/model';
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

  constructor(
    private fb: FormBuilder,
    private service: CommonService,
    private router: Router
  ) {
    this.form = this.fb.group({
      type: new FormControl('1'),
      nickName: new FormControl('', [Validators.required]),
      phoneNumber: new FormControl('', [
        Validators.required,
        Validators.pattern(/^(\+27|0)\d{9}/),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
      password: new FormControl('', [
        Validators.required,
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
        ),
      ]),
      referralPhoneNumber: new FormControl('', [
        Validators.pattern(/^(\+27|0)\d{9}/),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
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
    this.service.register(this.form.value).subscribe(
      (value) => {
        this.form.reset();
      },
      (error) => {
        console.log(error);
      }
    );
  }
}
