import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EscortsDashboardComponent } from './escorts-dashboard.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../../../../shared/testing/test-bed-defaults';

describe('EscortsDashboardComponent', () => {
  let component: EscortsDashboardComponent;
  let fixture: ComponentFixture<EscortsDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EscortsDashboardComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(EscortsDashboardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
