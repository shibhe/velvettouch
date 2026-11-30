import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { images } from 'src/app/shared/model';
import { homeMenu } from 'src/app/shared/model/data';
import {
  BannerAdItem,
  CityHeroSlotItem,
  CommonService,
  DirectoryListingItem,
  DirectorySearchRequest,
  DirectoryService,
  PlatformExtrasService,
  PremiumService,
  ProfileStoryItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  escortList: any[] = [];
  searchResults: DirectoryListingItem[] = [];
  heroSlots: CityHeroSlotItem[] = [];
  stories: ProfileStoryItem[] = [];
  activeStory: ProfileStoryItem | null = null;
  sidebarBanners: BannerAdItem[] = [];
  isFilteredView = false;
  totalResults = 0;
  activeSearchFilter: DirectorySearchRequest = { pageNumber: 1, pageSize: 12 };
  searchCurrentPage = 1;
  searchTotalPages = 1;
  searchPageSize = 12;
  homeMenu = homeMenu;
  image = images;
  loader = false;
  pages = 1;
  currentPage = 1;
  totalGroupedCount: number | null = null;

  constructor(
    private activatedRoute: ActivatedRoute,
    private directoryService: DirectoryService,
    private platformExtras: PlatformExtrasService,
    private premiumService: PremiumService,
    private commonService: CommonService
  ) {
    const resolved = this.activatedRoute.snapshot.data['info'];
    this.escortList = resolved?.response || [];
    this.pages = resolved?.meta?.totalPages || 1;
    this.currentPage = resolved?.meta?.currentPage || 1;
    this.totalGroupedCount = resolved?.meta?.totalCount ?? null;
    this.loader = !!resolved?.loader;
  }

  ngOnInit(): void {
    this.loadHeroSlots();
    this.loadStories();
    this.loadBanners();
  }

  loadHeroSlots(province?: string, city?: string): void {
    this.premiumService
      .getActiveHeroSlots(province, city)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.heroSlots = res?.response || [];
        },
      });
  }

  loadStories(city?: string): void {
    this.platformExtras
      .getActiveStories(city)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.stories = res?.response || [];
        },
      });
  }

  openStory(story: ProfileStoryItem): void {
    this.activeStory = story;
    this.platformExtras
      .recordStoryView(story.storyId)
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  closeStory(): void {
    this.activeStory = null;
  }

  loadBanners(province?: string, city?: string): void {
    this.platformExtras
      .getActiveBanners(province, city, 'SIDEBAR')
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.sidebarBanners = res?.response || [];
        },
      });
  }

  onBannerClick(banner: BannerAdItem): void {
    this.platformExtras
      .trackBannerClick(banner.bannerId)
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  search(filter: DirectorySearchRequest, pageNumber = 1): void {
    this.loader = true;
    this.isFilteredView = true;
    this.activeSearchFilter = {
      ...filter,
      pageNumber,
      pageSize: this.searchPageSize,
    };
    this.directoryService
      .searchDirectory(this.activeSearchFilter)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loader = false;
          this.searchResults = res?.response || [];
          this.totalResults = res?.meta?.totalCount ?? this.searchResults.length;
          this.searchCurrentPage = res?.meta?.currentPage || pageNumber;
          this.searchTotalPages =
            res?.meta?.totalPages ||
            Math.max(1, Math.ceil(this.totalResults / this.searchPageSize));
        },
        error: () => {
          this.loader = false;
          this.searchResults = [];
          this.totalResults = 0;
          this.searchCurrentPage = 1;
          this.searchTotalPages = 1;
        },
      });
  }

  onSearchPageChange(page: number): void {
    this.search(this.activeSearchFilter, page);
  }

  onGroupedPageChange(page: number): void {
    this.loader = true;
    this.commonService
      .getUsersList({ pageNumber: page, pageSize: 25 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.loader = false;
          this.escortList = res?.response || [];
          this.currentPage = res?.meta?.currentPage || page;
          this.pages = res?.meta?.totalPages || this.pages;
          this.totalGroupedCount = res?.meta?.totalCount ?? this.totalGroupedCount;
        },
        error: () => {
          this.loader = false;
        },
      });
  }

  resetSearch(): void {
    this.isFilteredView = false;
    this.searchResults = [];
    this.totalResults = 0;
    this.searchCurrentPage = 1;
    this.searchTotalPages = 1;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
