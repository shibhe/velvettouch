import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReviewEscortComponent } from './review-escort.component';

describe('ReviewEscortComponent', () => {
  let component: ReviewEscortComponent;
  let fixture: ComponentFixture<ReviewEscortComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewEscortComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewEscortComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
