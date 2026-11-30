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
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  eyesColor,
  genderList,
  hairColors,
  RoleType,
  yesOrNo,
} from 'src/app/shared/model';
import {
  CommonService,
  ToastService,
  TrustSafetyService,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  @ViewChild('standardTpl', { static: true }) standardTpl!: TemplateRef<any>;
  @ViewChild('searchInput') searchInput!: ElementRef;
  form: FormGroup;
  message = '';
  hairColors = hairColors;
  eyesColor = eyesColor;
  genderList = genderList;
  yesOrNo = yesOrNo;
  togglePassword = false;
  confirmTogglePassword = false;
  selectedAddress: any;
  place: any;
  loader = false;

  // Role picker options (publicly self-registrable roles)
  roleOptions = [
    { label: 'Advertiser / Escort Profile', value: RoleType.ESCORT },
    { label: 'Client / Viewer Account', value: RoleType.VIEWER },
    { label: 'VIP Member Account', value: RoleType.VIP },
  ];

  // SA +27 OTP verification state
  otpSending = false;
  otpVerifying = false;
  otpSent = false;
  otpVerified = false;
  otpHint = '';
  otpError = '';

  constructor(
    private fb: FormBuilder,
    private service: CommonService,
    private trustSafetyService: TrustSafetyService,
    private toastService: ToastService,
    private router: Router
  ) {
    this.form = this.fb.group({
      type: new FormControl('1'),
      roleName: new FormControl(RoleType.ESCORT, [Validators.required]),
      nickName: new FormControl('', [Validators.required]),
      phoneNumber: new FormControl('', [
        Validators.required,
        Validators.pattern(/^(\+27|0)\d{9}/),
        Validators.minLength(10),
        Validators.maxLength(15),
      ]),
      otpCode: new FormControl(''),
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
      popiaConsentAccepted: new FormControl(false, [Validators.requiredTrue]),
      address: new FormControl('', [Validators.required]),
      streetName: new FormControl(''),
      postalCode: new FormControl(''),
      city: new FormControl(''),
      town: new FormControl(''),
      province: new FormControl('', [Validators.required]),
      country: new FormControl('', [Validators.required]),
      latitude: new FormControl<number | null>(null),
      longitude: new FormControl<number | null>(null),
      age: new FormControl('', [Validators.required, Validators.min(18)]),
      canTravel: new FormControl('', [Validators.required]),
      eyeColour: new FormControl('', [Validators.required]),
      bust: new FormControl('', [Validators.required]),
      hairColour: new FormControl('', [Validators.required]),
      hoursAvailable: new FormControl('', [Validators.required]),
      gender: new FormControl('', [Validators.required]),
      aboutMe: new FormControl('', [Validators.required]),
    });
  }

  ngOnInit(): void {
    this.initializeAutocomplete();
  }

  onInputChange(value: string) {
    setTimeout(() => {
      this.initializeAutocomplete();
    }, 300);
  }

  initializeAutocomplete() {
    const g = (window as any)?.google;
    if (!g?.maps?.places || !this.searchInput?.nativeElement) {
      return;
    }

    const autocomplete = new g.maps.places.Autocomplete(
      this.searchInput?.nativeElement,
      {
        types: ['geocode'],
        componentRestrictions: { country: 'za' },
      }
    );

    autocomplete.addListener('place_changed', () => {
      this.place = autocomplete.getPlace();
      this.form.get('streetName')?.setValue(this.getPlaceName('sublocality'));
      this.form.get('postalCode')?.setValue(this.getPlaceName('postal_code'));
      this.form.get('city')?.setValue(this.getPlaceName('locality'));
      this.form
        .get('province')
        ?.setValue(this.getPlaceName('administrative_area_level_1'));
      this.form.get('country')?.setValue(this.getPlaceName('country'));
      this.form.get('town')?.setValue(this.getPlaceName('sublocality'));

      const location = this.place?.geometry?.location;
      if (location) {
        this.form.get('latitude')?.setValue(location.lat());
        this.form.get('longitude')?.setValue(location.lng());
      }
      this.selectedAddress = this.place.formatted_address || '';
    });
  }

  getPlaceName(type: any) {
    return (
      this.place?.address_components?.find((v: any) =>
        v.types.find((t: any) => t.includes(type))
      )?.short_name || ''
    );
  }

  setCanTravel(event: any) {
    const val = event?.target?.value;
    this.form.get('canTravel')?.setValue(val === 'true' || val === true);
  }

  sendOtp(): void {
    const phone = this.form.get('phoneNumber')?.value;
    if (!phone || this.form.get('phoneNumber')?.invalid) {
      this.otpError = 'Enter a valid South African phone number (+27 or 0...) first.';
      return;
    }

    this.otpSending = true;
    this.otpError = '';
    this.otpHint = '';

    this.trustSafetyService
      .requestOtp(phone, 'REGISTRATION')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.otpSending = false;
          if (res?.success) {
            this.otpSent = true;
            const preview = res.response?.devOtpPreview
              ? ` (Dev OTP: ${res.response.devOtpPreview})`
              : '';
            this.otpHint = `OTP sent to ${phone}. Valid for ${Math.round(
              (res.response?.expiresInSeconds || 300) / 60
            )} mins.${preview}`;
          } else {
            this.otpError = res?.message || 'Failed to send OTP.';
          }
        },
        error: (err) => {
          this.otpSending = false;
          this.otpError = err?.error?.message || 'Unable to send OTP.';
        },
      });
  }

  verifyOtpCode(): void {
    const phone = this.form.get('phoneNumber')?.value;
    const code = this.form.get('otpCode')?.value;
    if (!phone || !code) {
      this.otpError = 'Enter the 6-digit OTP code sent to your phone.';
      return;
    }

    this.otpVerifying = true;
    this.otpError = '';

    this.trustSafetyService
      .verifyOtp(phone, code, 'REGISTRATION')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.otpVerifying = false;
          if (res?.success) {
            this.otpVerified = true;
            this.otpHint = 'South African mobile number verified!';
          } else {
            this.otpError = res?.message || 'Invalid OTP code.';
          }
        },
        error: (err) => {
          this.otpVerifying = false;
          this.otpError = err?.error?.message || 'OTP verification failed.';
        },
      });
  }

  confirmPasswordValidator: ValidatorFn = (
    control: AbstractControl
  ): ValidationErrors | null => {
    const password = this.form.get('password')?.value;
    const confirmPassword = control?.value;
    return password !== confirmPassword ? { PasswordNoMatch: true } : null;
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

  register() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loader = true;
    this.service
      .register(this.form.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (value: any) => {
          this.loader = false;
          this.form.reset({ roleName: RoleType.ESCORT, type: '1', popiaConsentAccepted: false });
          this.otpSent = false;
          this.otpVerified = false;
          this.otpHint = '';
          this.message = value?.message || 'Registration successful!';
          this.toastService.show({
            template: this.standardTpl,
            classname: 'bg-success text-light',
            delay: 15000,
          });
        },
        (error) => {
          this.loader = false;
          this.message =
            error?.error?.message ||
            error?.error?.Message ||
            error?.Message ||
            error?.message ||
            'Registration failed.';
          this.toastService.show({
            template: this.standardTpl,
            classname: 'bg-danger text-light',
            delay: 15000,
          });
        }
      );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
