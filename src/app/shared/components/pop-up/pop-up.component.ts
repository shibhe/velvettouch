import { Component } from '@angular/core';
import { Toast, ToastService } from '../../services';

@Component({
  selector: 'oln-pop-up',
  templateUrl: './pop-up.component.html',
  styleUrls: ['./pop-up.component.scss'],
  host: {
    class: 'toast-container position-fixed top-0 end-0 p-3',
    style: 'z-index: 1200',
  },
})
export class PopUpComponent {
  toasts: Toast[] = [];

  constructor(private toastService: ToastService) {
    this.toasts = this.toastService.toasts;
  }

  remove(_t3: Toast) {
    this.toastService.remove(_t3);
  }
}
