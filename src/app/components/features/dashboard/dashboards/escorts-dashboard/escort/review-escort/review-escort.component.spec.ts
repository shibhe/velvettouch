import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReviewEscortComponent } from './review-escort.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../../../../../../shared/testing/test-bed-defaults';

describe('ReviewEscortComponent', () => {
  let component: ReviewEscortComponent;
  let fixture: ComponentFixture<ReviewEscortComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReviewEscortComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewEscortComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
