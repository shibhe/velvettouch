import { Routes } from '@angular/router';
import { MainComponent } from '../shared/components/main/main.component';
import { HomeComponent } from '../components/features/home/home.component';
import { GlobalResolver } from '../shared/resolver/global.resolver';
import { EscortRoleGuard } from '../shared/guard/escort-role.guard';
import {
  DisclaimerComponent,
  LoginComponent,
  RegisterComponent,
} from '../components/modules';
import {
  CardDetailComponent,
  TermsAndConditionsComponent,
} from '../shared/components';
import { UserResolver } from '../shared/resolver';
import { ReviewEscortComponent } from '../components/features/dashboard/escort/review-escort.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'terms-and-conditions',
    pathMatch: 'full',
  },
  {
    path: 'terms-and-conditions',
    component: TermsAndConditionsComponent,
    data: { title: 'Terms and condtions | One luxury night' },
  },
  {
    path: 'oln',
    component: MainComponent,
    data: { title: 'Home | One luxury night' },
    children: [
      {
        path: '',
        redirectTo: '/home',
        pathMatch: 'full',
      },

      {
        path: 'home',
        resolve: { info: GlobalResolver },
        component: HomeComponent,
        data: { title: 'Home | One luxury night' },
      },
      {
        path: 'review-escort',
        component: ReviewEscortComponent,
        data: { title: 'Review | One luxury night' },
      },
      {
        path: 'login',
        component: LoginComponent,
        data: { title: 'Login | One luxury night' },
      },
      {
        path: 'register',
        component: RegisterComponent,
        data: { title: 'Register | One luxury night' },
      },
      {
        path: 'disclaimer',
        component: DisclaimerComponent,
        data: { title: 'Disclaimer | One luxury night' },
      },
      {
        path: 'escorts-details/:id',
        component: CardDetailComponent,
        data: { title: 'Register | One luxury night' },
      },
      {
        path: 'admin',
        data: { title: 'Admin | One luxury night', role: ['admin'] },
        loadChildren: () =>
          import(
            '../components/features/dashboard/routing/admin-routing.module'
          ).then((m) => m.AdminRoutingModule),
      },
      {
        path: 'dashboard',
        data: { title: 'Dashboard | One luxury night', role: ['user'] },
        resolve: { info: UserResolver },
        canActivate: [EscortRoleGuard],
        loadChildren: () =>
          import(
            '../components/features/dashboard/routing/escort-routing.module'
          ).then((m) => m.EscortRoutingModule),
      },
    ],
  },
  // {
  //   path: '**',
  //   component: TermsAndConditionsComponent,
  //   data: { title: 'Terms and condtions | One luxury night' },
  // },
];
