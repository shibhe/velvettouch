import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { images } from '../../model';
import {
  CommonService,
  DirectorySearchRequest,
  DirectoryService,
} from '../../services';

@Component({
  selector: 'oln-cards',
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.scss'],
})
export class CardsComponent implements OnDestroy {
  private destroy$ = new Subject<void>();

  message = '';
  title = 'Escorts Directory';
  image = images;
  items: any[] = [];
  paginator = {
    pageNumber: 1,
    pageSize: 12,
  };
  pages = 1;
  currentPage = 1;
  totalCount = 0;
  loader = true;
  id = '';
  routeCity = '';
  activeFilter: DirectorySearchRequest = {};
  isFiltered = false;

  constructor(
    private activatedRoute: ActivatedRoute,
    private service: CommonService,
    private directoryService: DirectoryService
  ) {
    this.activatedRoute.params
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        this.id = params['id'] || '';
        this.paginator.pageNumber = 1;
        this.isFiltered = false;
        this.applyRouteContext();
        this.loadProfiles();
      });
  }

  private applyRouteContext(): void {
    const raw = (this.id || '').trim().toLowerCase();
    const cityMap: Record<string, string> = {
      escorts_johannesburg: 'Johannesburg',
      johannesburg: 'Johannesburg',
      escorts_pretoria: 'Pretoria',
      pretoria: 'Pretoria',
      escorts_cape_town: 'Cape Town',
      cape_town: 'Cape Town',
      escorts_durban: 'Durban',
      durban: 'Durban',
      escorts_witbank: 'Witbank',
      witbank: 'Witbank',
    };

    this.routeCity = cityMap[raw] || '';
    const stateTitle = history?.state?.title;
    this.message = history?.state?.message || '';

    if (stateTitle) {
      this.title = stateTitle;
    } else if (this.routeCity) {
      this.title = `Escorts in ${this.routeCity}`;
    } else if (raw === 'massage') {
      this.title = 'Massage Only Services';
    } else {
      this.title = 'Escorts Directory';
    }

    this.activeFilter = {
      city: this.routeCity || undefined,
      keyword: raw === 'massage' ? 'massage' : undefined,
      sortBy: 'FEATURED',
    };
  }

  loadProfiles(): void {
    this.loader = true;
    const req: DirectorySearchRequest = {
      ...this.activeFilter,
      pageNumber: this.paginator.pageNumber,
      pageSize: this.paginator.pageSize,
    };

    this.directoryService
      .searchDirectory(req)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loader = false;
          this.items = res?.response || [];
          this.totalCount = res?.meta?.totalCount ?? this.items.length;
          this.currentPage = res?.meta?.currentPage || this.paginator.pageNumber;
          this.pages =
            res?.meta?.totalPages ||
            Math.max(1, Math.ceil(this.totalCount / this.paginator.pageSize));
        },
        error: () => {
          // Graceful fallback to legacy endpoint if Directory API is unavailable
          this.getUsers();
        },
      });
  }

  getUsers(): void {
    this.service
      .getUsers(this.paginator, this.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (value: any) => {
          this.loader = false;
          this.items = value?.response || [];
          this.totalCount = value?.meta?.totalCount ?? this.items.length;
          this.currentPage = value?.meta?.currentPage || this.paginator.pageNumber;
          this.pages =
            value?.meta?.totalPages ||
            Math.max(1, Math.ceil(this.totalCount / this.paginator.pageSize));
        },
        error: () => {
          this.items = [];
          this.totalCount = 0;
          this.pages = 1;
          this.loader = false;
        },
      });
  }

  search(filter: DirectorySearchRequest): void {
    this.isFiltered = true;
    this.paginator.pageNumber = 1;
    this.activeFilter = {
      ...filter,
      city: filter.city || (!filter.province ? this.routeCity || undefined : undefined),
    };
    this.loadProfiles();
  }

  resetSearch(): void {
    this.isFiltered = false;
    this.paginator.pageNumber = 1;
    this.applyRouteContext();
    this.loadProfiles();
  }

  onPageSizeChange(newSize: number): void {
    this.paginator.pageSize = Number(newSize) || 12;
    this.paginator.pageNumber = 1;
    this.loadProfiles();
  }

  selectPageControl(page: number): void {
    this.paginator.pageNumber = page;
    this.loadProfiles();
  }

  maskPhone(phone?: string): string {
    return this.directoryService.maskPhoneNumber(phone);
  }

  getProfileLink(item: any): string[] {
    if (item?.vanitySlug) {
      return ['/oln/p', item.vanitySlug];
    }
    return ['/oln/escorts/escorts-details', String(item?.id)];
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
