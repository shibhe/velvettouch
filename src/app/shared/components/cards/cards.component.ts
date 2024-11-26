import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'oln-cards',
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.scss'],
})
export class CardsComponent {
  @Input() items: any[] = [];
  @Input() pages: any;
  @Input() currentPage: any;
  @Output() returnEvt = new EventEmitter();

  selectPageControl(event: any) {
    console.log(event);
  }
}
