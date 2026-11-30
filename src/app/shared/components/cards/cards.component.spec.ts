import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { DirectoryService } from '../../services';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../testing/test-bed-defaults';
import { CardsComponent } from './cards.component';

describe('CardsComponent', () => {
  let component: CardsComponent;
  let fixture: ComponentFixture<CardsComponent>;
  let searchDirectorySpy: jasmine.Spy;

  beforeEach(async () => {
    searchDirectorySpy = jasmine.createSpy('searchDirectory').and.returnValue(
      of({
        success: true,
        message: 'Success',
        response: [
          {
            id: 42,
            nickName: 'Naledi',
            city: 'Johannesburg',
            town: 'Sandton',
            age: 24,
            isAvailable: true,
            isVerified: true,
            averageRating: 4.8,
            reviewCount: 6,
          },
        ],
        meta: { currentPage: 1, pageSize: 12, totalCount: 25, totalPages: 3 },
      })
    );

    await TestBed.configureTestingModule({
      declarations: [CardsComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [
        ...SHARED_TEST_PROVIDERS,
        {
          provide: ActivatedRoute,
          useValue: { params: of({ id: 'escorts_johannesburg' }) },
        },
        {
          provide: DirectoryService,
          useValue: {
            searchDirectory: searchDirectorySpy,
            maskPhoneNumber: (p?: string) => (p ? '082 *** 4567' : ''),
          },
        },
      ],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(CardsComponent);
    component = fixture.componentInstance;
  });

  it('should map route slug to city and load paginated profiles', () => {
    expect(component).toBeTruthy();
    expect(component.routeCity).toBe('Johannesburg');
    expect(component.pages).toBe(3);
    expect(component.totalCount).toBe(25);
    expect(searchDirectorySpy).toHaveBeenCalledWith(
      jasmine.objectContaining({ city: 'Johannesburg', pageNumber: 1, pageSize: 12 })
    );
  });

  it('should filter escorts and paginate to page 2', () => {
    component.search({ keyword: 'Sandton', verifiedOnly: true, sortBy: 'TOP_RATED' });
    expect(searchDirectorySpy).toHaveBeenCalledWith(
      jasmine.objectContaining({
        keyword: 'Sandton',
        verifiedOnly: true,
        sortBy: 'TOP_RATED',
        pageNumber: 1,
      })
    );

    component.selectPageControl(2);
    expect(searchDirectorySpy).toHaveBeenCalledWith(
      jasmine.objectContaining({ pageNumber: 2 })
    );
  });
});
