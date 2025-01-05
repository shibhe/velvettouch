import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import {
  EscortComponent,
  ProfileComponent,
  ReviewEscortComponent,
} from '../escort';
import { EscortsUsersComponent } from '../escort/escorts-users/escorts-users.component';
import { UserResolver } from 'src/app/shared/resolver';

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
    resolve: { user: UserResolver },
    component: ProfileComponent,
  },
  {
    path: 'users',
    data: {
      title: 'Users | VelvetTouch.co.za',
    },
    component: EscortsUsersComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EscortRoutingModule {}
