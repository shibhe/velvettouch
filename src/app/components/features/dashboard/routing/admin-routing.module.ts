import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import {
  AdminComponent,
  UserDetailsComponent,
  ViewUsersComponent,
} from '../dashboards/admin-dashboard';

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
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(adminRoutes)],
  exports: [RouterModule],
})
export class AdminRoutingModule {}
