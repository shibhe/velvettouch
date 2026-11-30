import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { UserResolver } from 'src/app/shared/resolver';
import { RoleType } from 'src/app/shared/model';
import {
  EscortComponent,
  ImagesComponent,
  ReviewEscortComponent,
  ProfileComponent,
} from '../dashboards/escorts-dashboard/escort';
import { EscortsUsersComponent } from '../dashboards/escorts-dashboard/escort/escorts-users/escorts-users.component';
import { BillingWalletComponent } from '../dashboards/escorts-dashboard/escort/billing/billing-wallet.component';
import { MessagesComponent } from '../dashboards/escorts-dashboard/escort/messages/messages.component';
import { FavoritesComponent } from '../dashboards/escorts-dashboard/escort/favorites/favorites.component';
import { VipLoungeComponent } from '../dashboards/escorts-dashboard/escort/vip-lounge/vip-lounge.component';
import { PremiumHubComponent } from '../dashboards/escorts-dashboard/escort/premium-hub/premium-hub.component';
import { EscortProSuiteComponent } from '../dashboards/escorts-dashboard/escort/escort-pro-suite/escort-pro-suite.component';
import { SharedUiModule } from 'src/app/shared/shared-ui.module';
import { UnsavedChangesGuard } from 'src/app/shared/guard';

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
    canDeactivate: [UnsavedChangesGuard],
    component: ProfileComponent,
  },
  {
    path: 'users',
    data: {
      title: 'Users | VelvetTouch.co.za',
      roles: [RoleType.ESCORT, RoleType.SUPER_USER, RoleType.ADMIN],
    },
    component: EscortsUsersComponent,
  },
  {
    path: 'images',
    data: {
      title: 'My Gallery | VelvetTouch.co.za',
      roles: [RoleType.ESCORT, RoleType.SUPER_USER, RoleType.ADMIN],
    },
    component: ImagesComponent,
  },
  {
    path: 'reviews',
    data: {
      title: 'Reviews | VelvetTouch.co.za',
    },
    component: ReviewEscortComponent,
  },
  {
    path: 'billing',
    data: {
      title: 'Billing & Boosts | VelvetTouch.co.za',
    },
    component: BillingWalletComponent,
  },
  {
    path: 'messages',
    data: {
      title: 'Messages & Inquiries | VelvetTouch.co.za',
    },
    component: MessagesComponent,
  },
  {
    path: 'favorites',
    data: {
      title: 'Favorites & Saved Searches | VelvetTouch.co.za',
    },
    component: FavoritesComponent,
  },
  {
    path: 'vip-lounge',
    data: {
      title: 'VIP Lounge | VelvetTouch.co.za',
      roles: [RoleType.VIP, RoleType.ADMIN, RoleType.SUPER_USER],
    },
    component: VipLoungeComponent,
  },
  {
    path: 'premium',
    data: {
      title: 'Advertiser Premium Hub | VelvetTouch.co.za',
      roles: [RoleType.ESCORT, RoleType.ADMIN, RoleType.SUPER_USER],
    },
    component: PremiumHubComponent,
  },
  {
    path: 'premium-hub',
    redirectTo: 'premium',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'overview',
  },
];

@NgModule({
  declarations: [
    EscortComponent,
    EscortsUsersComponent,
    ReviewEscortComponent,
    ImagesComponent,
    BillingWalletComponent,
    MessagesComponent,
    FavoritesComponent,
    VipLoungeComponent,
    PremiumHubComponent,
    EscortProSuiteComponent,
  ],
  imports: [SharedUiModule, RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EscortRoutingModule {}
