import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  AuthService,
  CommonService,
  ToastService,
} from 'src/app/shared/services';
import { action } from '../../../shared/configs/store/app-state.store';
import {
  getDefaultRouteForRole,
  normalizeRoleType,
} from '../../../shared/model';
import { isSafeInternalUrl } from '../../../shared/guard';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'oln-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnDestroy, OnInit {
  @ViewChild('standardTpl', { static: true }) standardTpl!: TemplateRef<any>;
  private destroy$ = new Subject<void>();
  form: FormGroup;
  togglePassword = false;
  success = true;
  message = '';
  loader = false;

  constructor(
    private fb: FormBuilder,
    private service: CommonService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private authService: AuthService,
    private toastService: ToastService,
    private _store: Store
  ) {
    this.form = this.fb.group({
      password: new FormControl('', [
        Validators.required,
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
        ),
      ]),
      username: new FormControl('', [
        Validators.required,
        Validators.pattern(/^(\+27|0)\d{9}/),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
    });
  }

  ngOnInit(): void {}

  login() {
    // 0797591357
    // Password1!
    this.success = true;
    this.loader = true;
    this.service
      .login(this.form.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          this.success = response.success;
          this.loader = false;
          if (this.success) {
            this.toastService.show({
              template: this.standardTpl,
              classname: 'bg-success text-light',
              delay: 10000,
            });
            this.message = 'Successful logged in';
            const user = this.decodeToken(response?.response?.token);
            const normalizedRole =
              normalizeRoleType(user.role) || String(user.role || '').toUpperCase();
            const userDetail = {
              token: response?.response?.token,
              nickName: user.nickname,
              phoneNumber: user.phoneNumber,
              userType: user.type,
              role: normalizedRole,
              id: user.userId,
              isActive: String(user.isActive).toLowerCase(),
            };
            localStorage.setItem('appState', JSON.stringify(userDetail));
            this.authService.isLoggedIn = userDetail;
            this._store.dispatch(action(userDetail));
            const returnUrl =
              this.activatedRoute.snapshot.queryParamMap.get('returnUrl');
            if (isSafeInternalUrl(returnUrl)) {
              this.router.navigateByUrl(returnUrl!);
            } else {
              const route = getDefaultRouteForRole(normalizedRole);
              this.router.navigate([`/${route}`]);
            }
          }
        },
        (error) => {
          this.success = false;
          this.loader = false;
          this.message =
            error?.error?.message ||
            error?.error?.Message ||
            error?.Message ||
            error?.message;
          this.toastService.show({
            template: this.standardTpl,
            classname: 'bg-danger text-light',
            delay: 10000,
          });
        }
      );
  }

  decodeToken(token: string) {
    return JSON.parse(atob(token.split('.')[1]));
  }

  toggle() {
    this.togglePassword = !this.togglePassword;
  }

  get f() {
    return this.form.controls;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
