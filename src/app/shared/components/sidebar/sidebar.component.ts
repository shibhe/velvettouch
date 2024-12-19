import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'oln-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  private _isLoggedIn = false;
  @Input() menus: any[] = [];
  @Input() set isLoggedIn(value) {
    this._isLoggedIn = value;
  }
  get isLoggedIn() {
    return this._isLoggedIn;
  }

  ngOnInit(): void {}
}
