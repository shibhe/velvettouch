import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'oln-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit, OnChanges {
  private _isLoggedIn = false;
  @Input() menus: any[] = [];
  @Input() set isLoggedIn(value) {
    this._isLoggedIn = value;
  }
  get isLoggedIn() {
    return this._isLoggedIn;
  }

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    console.log('side bar', changes);
  }
}
