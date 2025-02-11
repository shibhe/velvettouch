import { Component } from '@angular/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'oln-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss'],
})
export class AdminComponent {
  data = {
    phoneNumber: '',
    nickName: '',
    isActive: '',
  };

  constructor(private _store: Store) {
    this._store.subscribe((store: any) => {
      this.data = {
        nickName: store.state.nickName,
        phoneNumber: store.state.phoneNumber,
        isActive: store.state.isActive,
      };
    });
  }
}
