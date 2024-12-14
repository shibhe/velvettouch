import { Component, Input } from '@angular/core';

@Component({
  selector: 'oln-escort-list',
  templateUrl: './escort-list.component.html',
  styleUrls: ['./escort-list.component.scss'],
})
export class EscortListComponent {
  @Input() items: any[] = [];
  @Input() pages: any;
  @Input() currentPage: any;
  constructor() {}
}
