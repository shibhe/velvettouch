import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import {
  AdminComponent,
  UpdateUserComponent,
  UserDetailsComponent,
  ViewUsersComponent,
} from '../dashboards/admin-dashboard';
import { ProfileComponent } from '../dashboards/escorts-dashboard/escort/profile';

const adminRoutes: Routes = [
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
    component: AdminComponent,
  },
  {
    path: 'profile',
    data: {
      title: 'User Profile | VelvetTouch.co.za',
    },
    component: ProfileComponent,
  },
  {
    path: 'users',
    data: {
      title: 'Users | VelvetTouch.co.za',
    },
    component: ViewUsersComponent,
    children: [
      {
        path: ':id',
        data: {
          title: 'User Details | VelvetTouch.co.za',
        },
        component: UserDetailsComponent,
      },
      {
        path: 'update/:id',
        data: {
          title: 'Update Details | VelvetTouch.co.za',
        },
        component: UpdateUserComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(adminRoutes)],
  exports: [RouterModule],
})
export class AdminRoutingModule {}
