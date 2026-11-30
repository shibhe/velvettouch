import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EscortComponent } from './escort.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../../../../../shared/testing/test-bed-defaults';

describe('EscortComponent', () => {
  let component: EscortComponent;
  let fixture: ComponentFixture<EscortComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EscortComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(EscortComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
