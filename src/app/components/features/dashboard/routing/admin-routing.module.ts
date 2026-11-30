import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import {
  AdminComponent,
  BillingAdminComponent,
  ManageRolesComponent,
  MarketingAdminComponent,
  SupportDeskComponent,
  SystemSettingsComponent,
  TrustSafetyQueueComponent,
  UpdateUserComponent,
  UserDetailsComponent,
  ViewUsersComponent,
} from '../dashboards/admin-dashboard';
import { ProfileComponent } from '../dashboards/escorts-dashboard/escort/profile';
import { RoleType } from 'src/app/shared/model';
import { SharedUiModule } from 'src/app/shared/shared-ui.module';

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
      roles: [RoleType.SUPER_USER, RoleType.ADMIN, RoleType.SUPPORT],
    },
    component: AdminComponent,
  },
  {
    path: 'profile',
    data: {
      title: 'User Profile | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN, RoleType.SUPPORT],
    },
    component: ProfileComponent,
  },
  {
    path: 'roles',
    data: {
      title: 'Roles Management | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN, RoleType.SUPPORT],
    },
    component: ManageRolesComponent,
  },
  {
    path: 'trust-safety',
    data: {
      title: 'Trust & Safety | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN, RoleType.SUPPORT],
    },
    component: TrustSafetyQueueComponent,
  },
  {
    path: 'billing',
    data: {
      title: 'Revenue & Payments | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN],
    },
    component: BillingAdminComponent,
  },
  {
    path: 'marketing',
    data: {
      title: 'Marketing, Promos & Banners | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN],
    },
    component: MarketingAdminComponent,
  },
  {
    path: 'support-desk',
    data: {
      title: 'Support Workbench | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN, RoleType.SUPPORT],
    },
    component: SupportDeskComponent,
  },
  {
    path: 'system-settings',
    data: {
      title: 'System Settings | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER],
    },
    component: SystemSettingsComponent,
  },
  {
    path: 'users',
    data: {
      title: 'Users | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN, RoleType.SUPPORT],
    },
    component: ViewUsersComponent,
  },
  {
    path: 'users/update/:id',
    data: {
      title: 'Update Details | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN],
    },
    component: UpdateUserComponent,
  },
  {
    path: 'users/:id',
    data: {
      title: 'User Details | VelvetTouch.co.za',
      roles: [RoleType.SUPER_USER, RoleType.ADMIN, RoleType.SUPPORT],
    },
    component: UserDetailsComponent,
  },
  {
    path: '**',
    redirectTo: 'overview',
  },
];

@NgModule({
  declarations: [
    AdminComponent,
    ViewUsersComponent,
    UserDetailsComponent,
    UpdateUserComponent,
    ManageRolesComponent,
    TrustSafetyQueueComponent,
    BillingAdminComponent,
    MarketingAdminComponent,
    SupportDeskComponent,
    SystemSettingsComponent,
  ],
  imports: [SharedUiModule, RouterModule.forChild(adminRoutes)],
  exports: [RouterModule],
})
export class AdminRoutingModule {}
