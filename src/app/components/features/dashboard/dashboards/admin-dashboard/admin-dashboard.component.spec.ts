import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminDashboardComponent } from './admin-dashboard.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../../../../shared/testing/test-bed-defaults';

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminDashboardComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
