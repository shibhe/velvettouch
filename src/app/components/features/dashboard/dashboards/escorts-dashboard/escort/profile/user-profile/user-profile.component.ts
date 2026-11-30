import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { eyesColor, genderList, hairColors } from 'src/app/shared/model';
import {
  AdvertiserService,
  DirectoryService,
  LocationCity,
  LocationProvince,
  UserRateItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss'],
})
export class UserProfileComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  profileForm: FormGroup;
  hairColors = hairColors;
  eyesColor = eyesColor;
  genderList = genderList;

  provinces: LocationProvince[] = [];
  cities: LocationCity[] = [];

  readonly standardServices = [
    'Companionship',
    'Dinner Dates',
    'Massage Only',
    'Incall',
    'Outcall',
    'Travel Companion',
    'Events & Functions',
    'Overnight',
    'Couples',
  ];

  selectedServices: string[] = [];
  rates: UserRateItem[] = [];

  loading = false;
  savingProfile = false;
  savingRates = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private fb: FormBuilder,
    private advertiserService: AdvertiserService,
    private directoryService: DirectoryService
  ) {
    this.profileForm = this.fb.group({
      nickName: ['', [Validators.required, Validators.maxLength(50)]],
      phoneNumber: ['', [Validators.maxLength(20)]],
      age: [18, [Validators.required, Validators.min(18), Validators.max(99)]],
      genderId: [''],
      aboutMe: ['', [Validators.maxLength(300)]],
      canTravel: [false],
      province: [''],
      city: [''],
      town: [''],
      hair: [''],
      eyes: [''],
      bust: [''],
      hoursAvailable: [''],
    });
  }

  ngOnInit(): void {
    this.directoryService
      .getLocations()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.provinces = res?.response || [];
          this.syncCityOptions();
        },
      });
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = true;
    this.advertiserService
      .getMyFullProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          const p = res?.response;
          if (p) {
            this.profileForm.patchValue({
              nickName: p.nickName,
              phoneNumber: p.phoneNumber,
              age: p.age || 18,
              genderId: p.genderId || '',
              aboutMe: p.aboutMe,
              canTravel: p.canTravel,
              province: p.province,
              city: p.city,
              town: p.town,
              hair: p.hair,
              eyes: p.eyes,
              bust: p.bust,
              hoursAvailable: p.hoursAvailable,
            });
            this.selectedServices = [...(p.services || [])];
            this.rates =
              p.rates && p.rates.length > 0
                ? [...p.rates]
                : [
                    { durationLabel: '1 Hour', incallPrice: null, outcallPrice: null, currency: 'ZAR' },
                    { durationLabel: '2 Hours', incallPrice: null, outcallPrice: null, currency: 'ZAR' },
                    { durationLabel: 'Overnight', incallPrice: null, outcallPrice: null, currency: 'ZAR' },
                  ];
            this.syncCityOptions();
          }
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  syncCityOptions(): void {
    const prov = this.profileForm.get('province')?.value;
    const match = this.provinces.find((p) => p.province === prov);
    this.cities = match ? match.cities : [];
  }

  toggleService(service: string): void {
    if (this.selectedServices.includes(service)) {
      this.selectedServices = this.selectedServices.filter((s) => s !== service);
    } else {
      this.selectedServices = [...this.selectedServices, service];
    }
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.savingProfile = true;
    this.feedbackMessage = '';
    const v = this.profileForm.value;

    this.advertiserService
      .updateMyFullProfile({
        ...v,
        genderId: v.genderId ? Number(v.genderId) : undefined,
        services: this.selectedServices,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.savingProfile = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.success
            ? 'Profile details updated successfully.'
            : res?.message || 'Unable to update profile.';
        },
        error: (err) => {
          this.savingProfile = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to update profile.';
        },
      });
  }

  addRateRow(): void {
    this.rates.push({
      durationLabel: '',
      incallPrice: null,
      outcallPrice: null,
      currency: 'ZAR',
      notes: '',
    });
  }

  removeRateRow(index: number): void {
    this.rates.splice(index, 1);
  }

  saveRates(): void {
    this.savingRates = true;
    this.feedbackMessage = '';
    const validRates = this.rates.filter((r) => r.durationLabel?.trim());

    this.advertiserService
      .saveMyRates(validRates)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.savingRates = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.success
            ? 'ZAR rates saved successfully.'
            : res?.message || 'Unable to save rates.';
          if (res?.response) {
            this.rates = res.response;
          }
        },
        error: (err) => {
          this.savingRates = false;
          this.feedbackSuccess = false;
          this.feedbackMessage =
            err?.error?.message || 'Unable to save rates.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
