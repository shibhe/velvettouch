import { Routes } from '@angular/router';
import { MainComponent } from '../shared/components/main/main.component';
import { HomeComponent } from '../components/modules/home/home.component';
import { GlobalResolver } from '../shared/resolver/global.resolver';
import {
  AgenciesComponent,
  ContactUsComponent,
  DisclaimerComponent,
  EscortListComponent,
  ForgotPasswordComponent,
  LoginComponent,
  PrivacyPolicyComponent,
  RegisterComponent,
  ScamAlertComponent,
  TermsAndConditionsComponent,
  TouringComponent,
} from '../components/modules';
import { CardDetailComponent, CardsComponent, TopEscortsComponent } from '../shared/components';
import { ReviewsComponent } from '../shared/components/reviews/reviews.component';
import { UserResolver } from '../shared/resolver';
import { RoleType } from '../shared/model';
import {
  AgeGateGuard,
  AuthGuard,
  GuestOnlyGuard,
  RoleBaseGuard,
} from '../shared/guard';
import { DashboardMainComponent } from '../components/features/dashboard/dashboard-main/dashboard-main.component';

export const routes: Routes = [
  {
    path: '',
    component: TermsAndConditionsComponent,
    data: {
      title:
        'Models, Escorts, Strippers, and Companions in South Africa | VelvetTouch.co.za',
    },
  },
  { path: 'home', redirectTo: '/oln/home', pathMatch: 'full' },
  { path: 'login', redirectTo: '/oln/login', pathMatch: 'full' },
  { path: 'register', redirectTo: '/oln/register', pathMatch: 'full' },
  { path: 'top-rated', redirectTo: '/oln/top-rated', pathMatch: 'full' },
  { path: 'reviews', redirectTo: '/oln/reviews', pathMatch: 'full' },
  {
    path: 'oln',
    component: MainComponent,
    canActivate: [AgeGateGuard],
    canActivateChild: [AgeGateGuard],
    data: { title: 'Home | VelvetTouch.co.za' },
    children: [
      {
        path: '',
        redirectTo: 'home',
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
        canActivate: [GuestOnlyGuard],
        data: { title: 'Login | VelvetTouch.co.za' },
      },
      {
        path: 'forgot-password',
        component: ForgotPasswordComponent,
        canActivate: [GuestOnlyGuard],
        data: {
          title: "Forgotten Password | Can't log in | VelvetTouch.co.za",
        },
      },
      {
        path: 'register',
        component: RegisterComponent,
        canActivate: [GuestOnlyGuard],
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
        path: 'agencies',
        component: AgenciesComponent,
        data: { title: 'SA Agencies & Parlours | VelvetTouch.co.za' },
      },
      {
        path: 'touring',
        component: TouringComponent,
        data: { title: 'Touring Companions in South Africa | VelvetTouch.co.za' },
      },
      {
        path: 'top-rated',
        component: TopEscortsComponent,
        data: { title: 'Top Rated Escorts in South Africa | VelvetTouch.co.za' },
      },
      {
        path: 'reviews',
        component: ReviewsComponent,
        data: { title: 'Verified Client Reviews | VelvetTouch.co.za' },
      },
      {
        path: 'p/:slug',
        component: CardDetailComponent,
        data: { title: 'Featured Profile | VelvetTouch.co.za' },
      },
      {
        path: 'escorts',
        component: EscortListComponent,
        children: [
          {
            path: '',
            redirectTo: 'all',
            pathMatch: 'full',
          },
          {
            path: 'escorts-details/:id',
            component: CardDetailComponent,
            data: { title: 'Escort Profile | VelvetTouch.co.za' },
          },
          {
            path: ':id',
            component: CardsComponent,
            data: { title: 'Escorts Directory | VelvetTouch.co.za' },
          },
        ],
      },
      {
        path: '**',
        redirectTo: 'home',
      },
    ],
  },
  {
    path: 'user',
    component: DashboardMainComponent,
    resolve: { info: UserResolver },
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'escort',
        pathMatch: 'full',
      },
      {
        path: 'admin',
        data: {
          title: 'Admin | VelvetTouch.co.za',
          roles: [RoleType.SUPER_USER, RoleType.ADMIN, RoleType.SUPPORT],
        },
        canLoad: [AuthGuard, RoleBaseGuard],
        canActivate: [AuthGuard, RoleBaseGuard],
        canActivateChild: [RoleBaseGuard],
        loadChildren: () =>
          import(
            '../components/features/dashboard/routing/admin-routing.module'
          ).then((m) => m.AdminRoutingModule),
      },
      {
        path: 'escort',
        data: {
          title: 'Dashboard | VelvetTouch.co.za',
          roles: [
            RoleType.ESCORT,
            RoleType.VIP,
            RoleType.VIEWER,
            RoleType.SUPPORT,
            RoleType.ADMIN,
            RoleType.SUPER_USER,
          ],
        },
        canLoad: [AuthGuard, RoleBaseGuard],
        canActivate: [AuthGuard, RoleBaseGuard],
        canActivateChild: [RoleBaseGuard],
        loadChildren: () =>
          import(
            '../components/features/dashboard/routing/escort-routing.module'
          ).then((m) => m.EscortRoutingModule),
      },
      {
        path: '**',
        redirectTo: 'escort',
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
