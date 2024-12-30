import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EscortsDashboardComponent } from './escorts-dashboard.component';

describe('EscortsDashboardComponent', () => {
  let component: EscortsDashboardComponent;
  let fixture: ComponentFixture<EscortsDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EscortsDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EscortsDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
