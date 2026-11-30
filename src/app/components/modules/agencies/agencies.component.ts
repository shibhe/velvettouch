import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  AdvertiserService,
  AgencyProfileItem,
  DirectoryService,
  LocationProvince,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-agencies',
  templateUrl: './agencies.component.html',
  styleUrls: ['./agencies.component.scss'],
})
export class AgenciesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  agencies: AgencyProfileItem[] = [];
  provinces: LocationProvince[] = [];
  selectedProvince = '';
  selectedCity = '';
  loading = false;

  constructor(
    private advertiserService: AdvertiserService,
    public directoryService: DirectoryService
  ) {}

  ngOnInit(): void {
    this.directoryService
      .getLocations()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.provinces = res?.response || [];
      });
    this.loadAgencies();
  }

  loadAgencies(): void {
    this.loading = true;
    this.advertiserService
      .getPublicAgencies(
        this.selectedProvince || undefined,
        this.selectedCity || undefined
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.agencies = res?.response || [];
        },
        error: () => {
          this.loading = false;
          this.agencies = [];
        },
      });
  }

  get availableCities(): string[] {
    const prov = this.provinces.find((p) => p.province === this.selectedProvince);
    return prov ? prov.cities.map((c) => c.city) : [];
  }

  onProvinceChange(): void {
    this.selectedCity = '';
    this.loadAgencies();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
