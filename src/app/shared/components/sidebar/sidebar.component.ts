import { Component, Input } from '@angular/core';

@Component({
  selector: 'oln-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  @Input() menus: any[] = [];
}
