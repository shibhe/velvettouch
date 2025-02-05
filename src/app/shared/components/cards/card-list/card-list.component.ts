import { Component, Input } from '@angular/core';
import { replaceString } from 'src/app/shared/functions/global.functions';
import { images } from 'src/app/shared/model';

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
  image = images;

  constructor() {}

  selectPageControl(event: any) {
   // console.log(event);
  }

  replaceString(value: string) {
    return replaceString(value);
  }
}
