import { Component } from '@angular/core';

@Component({
  selector: 'oln-contact-us',
  templateUrl: './contactUs.component.html',
  styleUrls: ['./contactUs.component.scss'],
})
export class ContactUsComponent {

  sendRequest() {
    const phoneNumber = '+27730352711';
    const message =
      'Thank you for contacting VelvetTouch.co.za! Please let us know how we can help you.';
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, '_blank');
  }
}
