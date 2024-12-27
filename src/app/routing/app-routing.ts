import { Routes } from '@angular/router';
import { MainComponent } from '../shared/components/main/main.component';
import { HomeComponent } from '../components/modules/home/home.component';
import { GlobalResolver } from '../shared/resolver/global.resolver';
import { EscortRoleGuard } from '../shared/guard/escort-role.guard';
import {
  ContactUsComponent,
  DisclaimerComponent,
  EscortListComponent,
  LoginComponent,
  RegisterComponent,
  TermsAndConditionsComponent,
} from '../components/modules';
import { CardDetailComponent, CardsComponent } from '../shared/components';
import { UserResolver } from '../shared/resolver';
import { ReviewEscortComponent } from '../components/features/dashboard/escort/review-escort.component';
import { RoleType } from '../shared/model';
import { AuthGuard } from '../shared/guard';
import {
  DashboardMainComponent,
  EscortComponent,
} from '../components/features';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'landing',
    pathMatch: 'full',
  },
  {
    path: 'landing',
    component: TermsAndConditionsComponent,
    data: {
      title:
        'Models, Escorts, Strippers, and Companions in South Africa | VelvetTouch.co.za',
    },
  },
  {
    path: 'oln',
    component: MainComponent,
    data: { title: 'Home | VelvetTouch.co.za' },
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
        data: { title: 'Home | VelvetTouch.co.za' },
      },
      {
        path: 'review-escort',
        component: ReviewEscortComponent,
        data: { title: 'Review | VelvetTouch.co.za' },
      },
      {
        path: 'login',
        component: LoginComponent,
        data: { title: 'Login | VelvetTouch.co.za' },
      },
      {
        path: 'register',
        component: RegisterComponent,
        data: { title: 'Register | VelvetTouch.co.za' },
      },
      {
        path: 'contact-us',
        component: ContactUsComponent,
        data: { title: 'Contact Us | VelvetTouch.co.za' },
      },
      {
        path: 'disclaimer',
        component: DisclaimerComponent,
        data: { title: 'Disclaimer | VelvetTouch.co.za' },
      },
      {
        path: 'escorts',
        component: EscortListComponent,
        children: [
          {
            path: ':id',
            component: CardsComponent,
            data: { title: 'Register | VelvetTouch.co.za' },
          },
          {
            path: 'escorts-details/:id',
            component: CardDetailComponent,
            data: { title: 'Register | VelvetTouch.co.za' },
          },
        ],
      },
      {
        path: 'admin',
        data: {
          title: 'Admin | VelvetTouch.co.za',
          role: [RoleType.ADMIN, RoleType.SUPER_USER],
        },
        canActivate: [AuthGuard],
        loadChildren: () =>
          import(
            '../components/features/dashboard/routing/admin-routing.module'
          ).then((m) => m.AdminRoutingModule),
      },
      {
        path: 'user',
        data: {
          title: 'Dashboard | VelvetTouch.co.za',
          role: [RoleType.ESCORT, RoleType.SUPPORT, RoleType.VIEWER],
        },
        resolve: { info: UserResolver },
        canActivate: [AuthGuard],
        component: EscortComponent,
        // loadChildren: () =>
        //   import(
        //     '../components/features/dashboard/routing/escort-routing.module'
        //   ).then((m) => m.EscortRoutingModule),
      },
    ],
  },
  {
    path: '**',
    component: TermsAndConditionsComponent,
    data: {
      title:
        'Models, Escorts, Strippers, and Companions in South Africa | VelvetTouch.co.za',
    },
  },
];
