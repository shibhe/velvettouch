import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';
import { RolePermission, RoleType } from '../model';
import { PermissionDirective } from './permission.directive';

@Component({
  template: `
    <div id="adminOnly" *olnPermission="[RoleType.ADMIN, RoleType.SUPER_USER]">Admin Content</div>
    <div id="vipFeature" *olnPermission="[RolePermission.ACCESS_VIP_FEATURES]">VIP Content</div>
  `,
})
class TestHostComponent {
  readonly RoleType = RoleType;
  readonly RolePermission = RolePermission;
}

describe('PermissionDirective', () => {
  let storeSubject: BehaviorSubject<any>;

  beforeEach(() => {
    storeSubject = new BehaviorSubject({ state: { role: RoleType.VIP } });
    TestBed.configureTestingModule({
      declarations: [PermissionDirective, TestHostComponent],
      providers: [{ provide: Store, useValue: storeSubject }],
    });
  });

  it('renders elements matching role or permission and hides unauthorized ones', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#adminOnly')).toBeNull();
    expect(fixture.nativeElement.querySelector('#vipFeature')).not.toBeNull();

    storeSubject.next({ state: { role: RoleType.ADMIN } });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#adminOnly')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#vipFeature')).toBeNull();
  });
});
