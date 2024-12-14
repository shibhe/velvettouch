import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'oln-nav',
  templateUrl: './nav.component.html',
  styleUrls: ['./nav.component.scss'],
})
export class NavComponent {
  isToggle = false;
  @Output() evtResult = new EventEmitter();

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

  clickEvt(value: any) {
    this.evtResult.emit(value);
  }
}
