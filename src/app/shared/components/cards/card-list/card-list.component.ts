import { Component, EventEmitter, Input, Output } from '@angular/core';
import { replaceString } from 'src/app/shared/functions/global.functions';
import { images } from 'src/app/shared/model';

@Component({
  selector: 'oln-card-list',
  templateUrl: './card-list.component.html',
  styleUrls: ['./card-list.component.scss'],
})
export class CardListComponent {
  @Input() items: any[] = [];
  @Input() pages = 1;
  @Input() currentPage = 1;
  @Input() totalCount: number | null = null;
  @Input() pageSize = 25;
  @Input() loader = false;
  @Output() pageChange = new EventEmitter<number>();
  image = images;

  constructor() {}

  selectPageControl(page: number): void {
    this.pageChange.emit(page);
  }

  replaceString(value: string) {
    return replaceString(value);
  }
}
