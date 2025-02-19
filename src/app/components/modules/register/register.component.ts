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
  yesOrNo,
} from 'src/app/shared/model';
import { CommonService, ToastService } from 'src/app/shared/services';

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

  constructor(
    private fb: FormBuilder,
    private service: CommonService,
    private toastService: ToastService,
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
      address: new FormControl('', [Validators.required]),
      streetName: new FormControl(''),
      postalCode: new FormControl(''),
      city: new FormControl(''),
      town: new FormControl(''),
      province: new FormControl('', [Validators.required]),
      country: new FormControl('', [Validators.required]),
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
    //clearTimeout(this.debounceTimer);
    setTimeout(() => {
      this.initializeAutocomplete();
    }, 300);
  }

  initializeAutocomplete() {
    const autocomplete = new google.maps.places.Autocomplete(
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
      this.selectedAddress = this.place.formatted_address || '';
    });
  }

  getPlaceName(type: any) {
    return (
      this.place.address_components?.find((v: any) =>
        v.types.find((v: any) => v.includes(type))
      )?.short_name || ''
    );
  }

  setCanTravel(event: any) {
    this.form.get('canTravel')?.setValue(Boolean(event?.target?.value));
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
    this.loader = true;
    this.service
      .register(this.form.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (value: any) => {
          this.loader = false;
          this.form.reset();
          this.message = value?.message;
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
            error?.message;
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
