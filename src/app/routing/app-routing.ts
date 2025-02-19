import { Routes } from '@angular/router';
import { MainComponent } from '../shared/components/main/main.component';
import { HomeComponent } from '../components/modules/home/home.component';
import { GlobalResolver } from '../shared/resolver/global.resolver';
import {
  ContactUsComponent,
  DisclaimerComponent,
  EscortListComponent,
  ForgotPasswordComponent,
  LoginComponent,
  PrivacyPolicyComponent,
  RegisterComponent,
  ScamAlertComponent,
  TermsAndConditionsComponent,
} from '../components/modules';
import { CardDetailComponent, CardsComponent } from '../shared/components';
import { UserResolver } from '../shared/resolver';
import { RoleType } from '../shared/model';
import { AuthGuard, RoleBaseGuard } from '../shared/guard';
import { DashboardMainComponent } from '../components/features';

export const routes: Routes = [
  {
    path: '',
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
        path: 'login',
        component: LoginComponent,
        data: { title: 'Login | VelvetTouch.co.za' },
      },
      {
        path: 'forgot-password',
        component: ForgotPasswordComponent,
        data: {
          title: "Forgotten Password | Can't log in | VelvetTouch.co.za",
        },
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
        path: 'safety',
        component: ScamAlertComponent,
        data: { title: 'Scam alert | VelvetTouch.co.za' },
      },
      {
        path: 'privacy',
        component: PrivacyPolicyComponent,
        data: { title: 'Privacy Policy | VelvetTouch.co.za' },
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
        path: '**',
        component: HomeComponent,
        data: { title: 'Home | VelvetTouch.co.za' },
      },
    ],
  },
  {
    path: 'user',
    component: DashboardMainComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'admin',
        data: {
          title: 'Admin | VelvetTouch.co.za',
          roles: [RoleType.ADMIN, RoleType.SUPER_USER],
        },
        resolve: { info: UserResolver },
        canActivate: [AuthGuard, RoleBaseGuard],
        loadChildren: () =>
          import(
            '../components/features/dashboard/routing/admin-routing.module'
          ).then((m) => m.AdminRoutingModule),
      },
      {
        path: 'escort',
        data: {
          title: 'Dashboard | VelvetTouch.co.za',
          roles: [RoleType.ESCORT, RoleType.SUPPORT, RoleType.VIEWER],
        },
        resolve: { info: UserResolver },
        canActivate: [AuthGuard, RoleBaseGuard],
        loadChildren: () =>
          import(
            '../components/features/dashboard/routing/escort-routing.module'
          ).then((m) => m.EscortRoutingModule),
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
