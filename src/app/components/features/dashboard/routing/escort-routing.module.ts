import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { UserResolver } from 'src/app/shared/resolver';
import { EscortGuard } from 'src/app/shared/guard';
import {
  EscortComponent,
  ReviewEscortComponent,
  ProfileComponent,
} from '../dashboards/escorts-dashboard/escort';
import { EscortsUsersComponent } from '../dashboards/escorts-dashboard/escort/escorts-users/escorts-users.component';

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
    canActivate: [EscortGuard],
  },
  {
    path: 'profile',
    data: {
      title: 'Profile | VelvetTouch.co.za',
    },
    resolve: { user: UserResolver },
    component: ProfileComponent,
  },
  {
    path: 'users',
    data: {
      title: 'Users | VelvetTouch.co.za',
    },
    component: EscortsUsersComponent,
    canActivate: [EscortGuard],
  },
  {
    path: 'reviews',
    data: {
      title: 'Reviews | VelvetTouch.co.za',
    },
    component: ReviewEscortComponent,
    canActivate: [EscortGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EscortRoutingModule {}
