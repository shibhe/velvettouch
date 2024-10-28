import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PopUpComponent } from '../components';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  imports: [NgbModule, CommonModule],
})
export class PopUpModule {
  constructor(private modal: NgbModal) {}

  termsAndConditions() {
    const data = {};
    const ref = this.modal.open(PopUpComponent, {
      size: 'lg',
      backdrop: 'static',
      centered: true,
    });
    ref.componentInstance.details = data;
  }
}
