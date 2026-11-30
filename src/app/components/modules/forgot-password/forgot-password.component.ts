import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ToastService, TrustSafetyService } from 'src/app/shared/services';

@Component({
  selector: 'oln-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements OnDestroy {
  @ViewChild('standardTpl', { static: true }) standardTpl!: TemplateRef<any>;
  private destroy$ = new Subject<void>();

  form: FormGroup;
  resetForm: FormGroup;
  step: 'REQUEST_OTP' | 'RESET_PASSWORD' = 'REQUEST_OTP';
  loader = false;
  message = '';
  devOtpHint = '';
  submittedPhone = '';

  constructor(
    private fb: FormBuilder,
    private trustSafetyService: TrustSafetyService,
    private toastService: ToastService,
    private router: Router
  ) {
    this.form = this.fb.group({
      phoneNumber: new FormControl('', [
        Validators.required,
        Validators.pattern(/^(\+27|0)\d{9}$/),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
    });

    this.resetForm = this.fb.group({
      otpCode: new FormControl('', [
        Validators.required,
        Validators.pattern(/^\d{6}$/),
      ]),
      newPassword: new FormControl('', [
        Validators.required,
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
        ),
      ]),
      confirmPassword: new FormControl('', [Validators.required]),
    });
  }

  get f() {
    return this.form.controls;
  }

  get rf() {
    return this.resetForm.controls;
  }

  get passwordsMismatch(): boolean {
    const pw = this.resetForm.get('newPassword')?.value;
    const confirm = this.resetForm.get('confirmPassword')?.value;
    return !!confirm && pw !== confirm;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loader = true;
    this.submittedPhone = this.form.value.phoneNumber;

    this.trustSafetyService
      .forgotPassword(this.submittedPhone)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loader = false;
          this.message =
            res?.message ||
            'If an account exists for this number, a verification code has been sent.';
          this.devOtpHint = res?.response?.devOtpPreview || '';
          this.step = 'RESET_PASSWORD';
          this.toastService.show({
            template: this.standardTpl,
            classname: 'bg-success text-light',
            delay: 8000,
          });
        },
        error: (err) => {
          this.loader = false;
          this.message =
            err?.error?.message || 'Unable to send verification code.';
          this.toastService.show({
            template: this.standardTpl,
            classname: 'bg-danger text-light',
            delay: 8000,
          });
        },
      });
  }

  completeReset(): void {
    if (this.resetForm.invalid || this.passwordsMismatch) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.loader = true;
    const { otpCode, newPassword } = this.resetForm.value;

    this.trustSafetyService
      .resetPassword(this.submittedPhone, otpCode, newPassword)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loader = false;
          if (res?.success) {
            this.message =
              res.message || 'Password reset successfully. You can now log in.';
            this.toastService.show({
              template: this.standardTpl,
              classname: 'bg-success text-light',
              delay: 8000,
            });
            setTimeout(() => this.router.navigate(['/oln/login']), 1500);
          } else {
            this.message = res?.message || 'Password reset failed.';
            this.toastService.show({
              template: this.standardTpl,
              classname: 'bg-danger text-light',
              delay: 8000,
            });
          }
        },
        error: (err) => {
          this.loader = false;
          this.message = err?.error?.message || 'Password reset failed.';
          this.toastService.show({
            template: this.standardTpl,
            classname: 'bg-danger text-light',
            delay: 8000,
          });
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
