import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BasicSearchComponent } from './basic-search.component';
import {
  SHARED_TEST_IMPORTS,
  SHARED_TEST_PROVIDERS,
  SHARED_TEST_SCHEMAS,
} from '../../testing/test-bed-defaults';

describe('BasicSearchComponent', () => {
  let component: BasicSearchComponent;
  let fixture: ComponentFixture<BasicSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BasicSearchComponent],
      imports: [...SHARED_TEST_IMPORTS],
      providers: [...SHARED_TEST_PROVIDERS],
      schemas: [...SHARED_TEST_SCHEMAS],
    }).compileComponents();

    fixture = TestBed.createComponent(BasicSearchComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
