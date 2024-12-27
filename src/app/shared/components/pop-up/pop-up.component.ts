import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'oln-pop-up',
  templateUrl: './pop-up.component.html',
  styleUrls: ['./pop-up.component.scss'],
})
export class PopUpComponent {
  @Input() message: any;
  @Input() className: any;

  constructor(private activeModal: NgbActiveModal) {}

  close() {
    this.activeModal.close('Close me');
  }
}
