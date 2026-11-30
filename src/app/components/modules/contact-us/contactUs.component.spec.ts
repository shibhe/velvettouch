import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContactUsComponent } from './contactUs.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../../shared/testing/test-bed-defaults';

describe('ContactUsComponent', () => {
  let component: ContactUsComponent;
  let fixture: ComponentFixture<ContactUsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContactUsComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactUsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
