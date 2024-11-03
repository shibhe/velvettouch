import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopEscortsComponent } from './top-escorts.component';

describe('TopEscortsComponent', () => {
  let component: TopEscortsComponent;
  let fixture: ComponentFixture<TopEscortsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TopEscortsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopEscortsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
