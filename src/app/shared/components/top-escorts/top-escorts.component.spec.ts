import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { DirectoryService, PlatformExtrasService } from '../../services';
import { SHARED_TEST_IMPORTS, SHARED_TEST_PROVIDERS } from '../../testing/test-bed-defaults';
import { TopEscortsComponent } from './top-escorts.component';

describe('TopEscortsComponent', () => {
  let component: TopEscortsComponent;
  let fixture: ComponentFixture<TopEscortsComponent>;
  let getTopRatedSpy: jasmine.Spy;

  beforeEach(async () => {
    getTopRatedSpy = jasmine.createSpy('getTopRated').and.returnValue(
      of({
        success: true,
        message: 'Success',
        response: [
          {
            id: 10,
            nickName: 'Zuri',
            slug: 'zuri-johannesburg-10',
            age: 25,
            province: 'Gauteng',
            city: 'Johannesburg',
            town: 'Sandton',
            isAvailable: true,
            isVerified: true,
            canTravel: true,
            hair: 'Black',
            eyes: 'Brown',
            bust: 'C',
            roleName: 'ESCORT',
            averageRating: 4.9,
            reviewCount: 14,
            favoriteCount: 22,
            rankingScore: 4.85,
            vipTier: 'BLACK_CARD',
            videoCallsEnabled: true,
          },
        ],
      })
    );

    await TestBed.configureTestingModule({
      imports: [...SHARED_TEST_IMPORTS],
      declarations: [TopEscortsComponent],
      providers: [
        ...SHARED_TEST_PROVIDERS,
        { provide: DirectoryService, useValue: { getTopRated: getTopRatedSpy } },
        {
          provide: PlatformExtrasService,
          useValue: {
            isLowDataMode: false,
            lowDataMode$: new BehaviorSubject<boolean>(false).asObservable(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TopEscortsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load top rated escorts on init', () => {
    expect(component).toBeTruthy();
    expect(getTopRatedSpy).toHaveBeenCalled();
    expect(component.escorts.length).toBe(1);
    expect(component.escorts[0].nickName).toBe('Zuri');
  });

  it('should reload leaderboard when toggling city, verified, or available-now filters', () => {
    component.selectCity('Cape Town');
    component.toggleVerified();
    component.toggleAvailableNow();

    expect(getTopRatedSpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        city: 'Cape Town',
        verifiedOnly: true,
        availableNowOnly: true,
      })
    );
  });

  it('should return gold, silver, and bronze medal classes for top 3 ranks', () => {
    expect(component.getRankBadgeClass(0)).toBe('rank-gold');
    expect(component.getRankBadgeClass(1)).toBe('rank-silver');
    expect(component.getRankBadgeClass(2)).toBe('rank-bronze');
    expect(component.getRankBadgeClass(3)).toBe('rank-default');
  });
});
