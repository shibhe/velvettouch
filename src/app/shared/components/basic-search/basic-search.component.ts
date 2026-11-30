import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { eyesColor, genderList, hairColors } from '../../model';
import {
  DirectorySearchRequest,
  DirectoryService,
  LocationCity,
  LocationProvince,
} from '../../services';

@Component({
  selector: 'oln-basic-search',
  templateUrl: './basic-search.component.html',
  styleUrls: ['./basic-search.component.scss'],
})
export class BasicSearchComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  form: FormGroup;
  @Input() value = '';
  @Input() initialCity = '';
  @Input() placeholder = 'Search by nickname, suburb, city, or keyword...';
  @Output() searchTermEmitter = new EventEmitter<DirectorySearchRequest>();
  @Output() resetFiltersEmitter = new EventEmitter<void>();

  eyesColor = eyesColor;
  hairColors = hairColors;
  genderList = genderList;
  isAdvancedSearch = false;

  provinces: LocationProvince[] = [];
  availableCities: LocationCity[] = [];
  locatingNearMe = false;
  nearMeActive = false;
  nearMeError = '';

  constructor(
    private fb: FormBuilder,
    private directoryService: DirectoryService
  ) {
    this.form = this.fb.group({
      keyword: new FormControl(this.value),
      province: new FormControl(''),
      city: new FormControl(''),
      town: new FormControl(''),
      genderId: new FormControl(''),
      hair: new FormControl(''),
      eyes: new FormControl(''),
      minAge: new FormControl(''),
      maxAge: new FormControl(''),
      availableNowOnly: new FormControl(false),
      verifiedOnly: new FormControl(false),
      touringOnly: new FormControl(false),
      canTravel: new FormControl(false),
      radiusKm: new FormControl(25),
      latitude: new FormControl(null),
      longitude: new FormControl(null),
      sortBy: new FormControl('FEATURED'),
    });
  }

  ngOnInit(): void {
    this.directoryService
      .getLocations()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.provinces = res?.response || [];
          if (this.initialCity) {
            const matchProv = this.provinces.find((p) =>
              p.cities.some(
                (c) => c.city.toLowerCase() === this.initialCity.toLowerCase()
              )
            );
            if (matchProv) {
              this.availableCities = matchProv.cities;
              this.form.patchValue({
                province: matchProv.province,
                city: this.initialCity,
              });
            }
          }
        },
      });
  }

  onProvinceChange(): void {
    const selected = this.form.get('province')?.value;
    const match = this.provinces.find((p) => p.province === selected);
    this.availableCities = match ? match.cities : [];
    this.form.get('city')?.setValue('');
  }

  toggleFilters(): void {
    this.isAdvancedSearch = !this.isAdvancedSearch;
  }

  toggleQuickFilter(
    controlName: 'availableNowOnly' | 'verifiedOnly' | 'touringOnly' | 'canTravel'
  ): void {
    const ctrl = this.form.get(controlName);
    ctrl?.setValue(!ctrl.value);
    this.search();
  }

  useNearMe(): void {
    if (this.nearMeActive) {
      this.nearMeActive = false;
      this.form.patchValue({ latitude: null, longitude: null });
      this.search();
      return;
    }

    if (!navigator.geolocation) {
      this.nearMeError = 'Geolocation is not supported in this browser.';
      return;
    }

    this.locatingNearMe = true;
    this.nearMeError = '';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.locatingNearMe = false;
        this.nearMeActive = true;
        this.form.patchValue({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          sortBy: 'NEAREST',
        });
        this.search();
      },
      () => {
        this.locatingNearMe = false;
        this.nearMeError = 'Location permission denied. Select a province/city instead.';
      },
      { timeout: 8000 }
    );
  }

  search(): void {
    const v = this.form.value;
    const payload: DirectorySearchRequest = {
      keyword: v.keyword?.trim() || undefined,
      province: v.province || undefined,
      city: v.city || undefined,
      town: v.town?.trim() || undefined,
      genderId: v.genderId ? Number(v.genderId) : null,
      hair: v.hair || undefined,
      eyes: v.eyes || undefined,
      minAge: v.minAge ? Number(v.minAge) : null,
      maxAge: v.maxAge ? Number(v.maxAge) : null,
      availableNowOnly: !!v.availableNowOnly,
      verifiedOnly: !!v.verifiedOnly,
      touringOnly: !!v.touringOnly,
      canTravel: v.canTravel ? true : null,
      latitude: this.nearMeActive ? v.latitude : null,
      longitude: this.nearMeActive ? v.longitude : null,
      radiusKm: this.nearMeActive ? Number(v.radiusKm || 25) : null,
      sortBy: v.sortBy || 'FEATURED',
      pageNumber: 1,
      pageSize: 18,
    };
    this.searchTermEmitter.emit(payload);
  }

  resetFilters(): void {
    this.nearMeActive = false;
    this.nearMeError = '';
    this.availableCities = [];
    this.form.reset({
      keyword: '',
      province: '',
      city: '',
      town: '',
      genderId: '',
      hair: '',
      eyes: '',
      minAge: '',
      maxAge: '',
      availableNowOnly: false,
      verifiedOnly: false,
      touringOnly: false,
      canTravel: false,
      radiusKm: 25,
      latitude: null,
      longitude: null,
      sortBy: 'FEATURED',
    });
    this.resetFiltersEmitter.emit();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
