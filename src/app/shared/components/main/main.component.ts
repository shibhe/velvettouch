import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { homeMenu } from '../../model';

@Component({
  selector: 'oln-main',
  standalone: false,
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css']
})
export class MainComponent {
  homeMenu = homeMenu
}
