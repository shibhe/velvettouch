import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EscortsUsersComponent } from './escorts-users.component';

describe('EscortsUsersComponent', () => {
  let component: EscortsUsersComponent;
  let fixture: ComponentFixture<EscortsUsersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EscortsUsersComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EscortsUsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
