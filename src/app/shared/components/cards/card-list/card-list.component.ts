import { Component, Input } from '@angular/core';

@Component({
  selector: 'oln-card-list',
  templateUrl: './card-list.component.html',
  styleUrls: ['./card-list.component.scss'],
})
export class CardListComponent {
  @Input() items: any[] = [];
  @Input() pages: any;
  @Input() currentPage: any;
  @Input() loader = false;

  constructor() {}
  
  selectPageControl(event: any) {
    console.log(event);
  }
}
