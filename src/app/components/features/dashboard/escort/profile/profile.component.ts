import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'oln-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent {
  user: any;
  constructor(private activatedRoute: ActivatedRoute) {
    this.user = this.activatedRoute.snapshot.data['user'];
  }
}
