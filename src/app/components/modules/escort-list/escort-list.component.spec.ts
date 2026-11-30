import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EscortListComponent } from './escort-list.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../../shared/testing/test-bed-defaults';

describe('EscortListComponent', () => {
  let component: EscortListComponent;
  let fixture: ComponentFixture<EscortListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EscortListComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(EscortListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
