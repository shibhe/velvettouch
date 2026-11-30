import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  DirectoryService,
  LocationProvince,
  TouringScheduleItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-touring',
  templateUrl: './touring.component.html',
  styleUrls: ['./touring.component.scss'],
})
export class TouringComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  tours: TouringScheduleItem[] = [];
  provinces: LocationProvince[] = [];
  selectedProvince = '';
  selectedCity = '';
  loading = false;

  constructor(private directoryService: DirectoryService) {}

  ngOnInit(): void {
    this.directoryService
      .getLocations()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.provinces = res?.response || [];
      });
    this.loadTours();
  }

  loadTours(): void {
    this.loading = true;
    this.directoryService
      .getActiveTouring(
        this.selectedProvince || undefined,
        this.selectedCity || undefined
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.tours = res?.response || [];
        },
        error: () => {
          this.loading = false;
          this.tours = [];
        },
      });
  }

  get availableCities(): string[] {
    const prov = this.provinces.find((p) => p.province === this.selectedProvince);
    return prov ? prov.cities.map((c) => c.city) : [];
  }

  onProvinceChange(): void {
    this.selectedCity = '';
    this.loadTours();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
