import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EscortsUsersComponent } from './escorts-users.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../../../../../../shared/testing/test-bed-defaults';

describe('EscortsUsersComponent', () => {
  let component: EscortsUsersComponent;
  let fixture: ComponentFixture<EscortsUsersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EscortsUsersComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(EscortsUsersComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
