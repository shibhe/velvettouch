import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { Store } from '@ngrx/store';
import { AuthService } from '../../services';

@Component({
  selector: 'oln-nav',
  templateUrl: './nav.component.html',
  styleUrls: ['./nav.component.scss'],
})
export class NavComponent implements OnInit, OnChanges {
  private _isLoggedIn = false;
  @Input() set isLoggedIn(value) {
    this._isLoggedIn = value;
  }
  get isLoggedIn() {
    return this._isLoggedIn;
  }
  @Output() evtResult = new EventEmitter();
  isToggle = false;
  user = {
    role: '',
    username: '',
    type: '',
  };

  constructor(private _store: Store, private authService: AuthService) {
    this._store.subscribe((value: any) => {
      this.user = {
        username: value?.state?.nickName,
        role: value?.state?.role,
        type: value?.state?.userType,
      };
    });
  }
  
  ngOnChanges(changes: SimpleChanges): void {
    console.log('nav component', changes)
  }

  ngOnInit(): void {}

  toggle() {
    this.isToggle = !this.isToggle;
    if (this.isToggle) {
      const mobileNavToggleBtn = document.querySelector(
        '.mobile-nav-toggle'
      ) as HTMLElement;
      const body = document.querySelector('body') as HTMLElement;
      body.classList.toggle('mobile-nav-active');
      mobileNavToggleBtn.classList.toggle('bi-list');
      mobileNavToggleBtn.classList.toggle('bi-x');
    } else {
      document.querySelectorAll('#navmenu a').forEach((navmenu) => {
        navmenu.addEventListener('click', () => {
          if (document.querySelector('.mobile-nav-active')) {
            const mobileNavToggleBtn = document.querySelector(
              '.mobile-nav-toggle'
            ) as HTMLElement;
            const body = document.querySelector('body') as HTMLElement;
            body.classList.toggle('mobile-nav-active');
            mobileNavToggleBtn.classList.toggle('bi-list');
            mobileNavToggleBtn.classList.toggle('bi-x');
          }
        });
      });
    }
  }

  logout() {
    this.authService.logout();
  }

  clickEvt(value: any) {
    this.evtResult.emit(value);
  }
}
