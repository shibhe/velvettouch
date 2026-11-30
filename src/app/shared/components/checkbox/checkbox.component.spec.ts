import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxComponent } from './checkbox.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../testing/test-bed-defaults';

describe('CheckboxComponent', () => {
  let component: CheckboxComponent;
  let fixture: ComponentFixture<CheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckboxComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckboxComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
