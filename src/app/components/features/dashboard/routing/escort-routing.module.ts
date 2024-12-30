import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import {
  EscortComponent,
  ProfileComponent,
  ReviewEscortComponent,
} from '../escort';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'overview',
    pathMatch: 'full',
  },
  {
    path: 'overview',
    data: {
      title: 'Overview | VelvetTouch.co.za',
    },
    component: EscortComponent,
  },
  {
    path: 'review',
    component: ReviewEscortComponent,
    data: { title: 'Review | VelvetTouch.co.za' },
  },
  {
    path: 'profile',
    data: {
      title: 'Profile | VelvetTouch.co.za',
    },
    component: ProfileComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EscortRoutingModule {}
