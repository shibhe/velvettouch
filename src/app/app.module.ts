import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { NgTemplateOutlet } from '@angular/common';
import { AppRoutingModule } from './routing/app-routing.module';
import { AppComponent } from './app.component';
import { ReactiveFormsModule } from '@angular/forms';
import {
  AuthService,
  CommonService,
  NavMenuService,
  PopUpModule,
  ToastService,
} from './shared/services';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import {
  ContactUsComponent,
  DisclaimerComponent,
  HomeComponent,
  LoginComponent,
  RegisterComponent,
  TermsAndConditionsComponent,
} from './components/modules';
import {
  PaginationComponent,
  TableComponent,
  CheckboxComponent,
  RadioComponent,
  CardsComponent,
  CardDetailComponent,
  SidebarComponent,
  ActionButtonsComponent,
  NavComponent,
  MainComponent,
  TopEscortsComponent,
  FooterComponent,
  PopUpComponent,
  LoaderComponent,
} from './shared/components';
import { GlobalResolver, UserResolver } from './shared/resolver';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AppStoreModule } from './shared/configs/store';
import { GlobalInterceptor } from './shared/interceptor';
import { GoogleMapsModule } from '@angular/google-maps';
import { EscortListComponent } from './components/modules/escort-list/escort-list.component';
import { CardListComponent } from './shared/components/cards/card-list/card-list.component';
import { DashboardMainComponent } from './components/features/dashboard/dashboard-main/dashboard-main.component';
import { BasicSearchComponent } from './shared/components/basic-search/basic-search.component';
import { IsLoggedInDirective, PermissionDirective } from './shared/directives';
import { EscortsDashboardComponent } from './components/features/dashboard/dashboards/escorts-dashboard/escorts-dashboard.component';
import { AdminDashboardComponent } from './components/features/dashboard/dashboards/admin-dashboard/admin-dashboard.component';
import { ReviewsComponent } from './shared/components/reviews/reviews.component';

import { ScamAlertComponent } from './components/modules/scam-alert/scam-alert.component';
import { PrivacyPolicyComponent } from './components/modules/privacy-policy/privacy-policy.component';

import { ForgotPasswordComponent } from './components/modules/forgot-password/forgot-password.component';
import { IsActiveDirective } from './shared/directives/is-active.directive';
import { AdminComponent } from './components/features/dashboard/dashboards/admin-dashboard/admin/admin.component';
import { ViewUsersComponent } from './components/features/dashboard/dashboards/admin-dashboard/admin/view-users/view-users.component';
import {
  EscortComponent,
  ProfileComponent,
  ImagesComponent,
  ReviewEscortComponent,
} from './components/features/dashboard/dashboards/escorts-dashboard/escort';
import {
  UserProfileComponent,
  SettingsComponent,
  GalleryComponent,
} from './components/features/dashboard/dashboards/escorts-dashboard/escort/profile';
import { UserDetailsComponent } from './components/features/dashboard/dashboards/admin-dashboard';
import { UpdateUserComponent } from './components/features/dashboard/dashboards/admin-dashboard/admin/view-users/update-user/update-user.component';

@NgModule({
  declarations: [
    AppComponent,
    EscortComponent,
    AdminComponent,
    HomeComponent,
    PaginationComponent,
    TableComponent,
    CheckboxComponent,
    RadioComponent,
    CardsComponent,
    CardDetailComponent,
    SidebarComponent,
    ActionButtonsComponent,
    TermsAndConditionsComponent,
    LoginComponent,
    RegisterComponent,
    NavComponent,
    MainComponent,
    TopEscortsComponent,
    FooterComponent,
    PopUpComponent,
    LoaderComponent,
    ProfileComponent,
    ImagesComponent,
    DisclaimerComponent,
    ContactUsComponent,
    PermissionDirective,
    EscortListComponent,
    CardListComponent,
    DashboardMainComponent,
    BasicSearchComponent,
    IsLoggedInDirective,
    EscortsDashboardComponent,
    AdminDashboardComponent,
    ReviewsComponent,
    ReviewEscortComponent,
    ScamAlertComponent,
    PrivacyPolicyComponent,
    UserProfileComponent,
    SettingsComponent,
    GalleryComponent,
    ForgotPasswordComponent,
    IsActiveDirective,
    ViewUsersComponent,
    UserDetailsComponent,
    UpdateUserComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    AppStoreModule,
    HttpClientModule,
    ReactiveFormsModule,
    NgbModule,
    PopUpModule,
    GoogleMapsModule,
    NgTemplateOutlet,
  ],
  exports: [SidebarComponent],
  providers: [
    CommonService,
    GlobalResolver,
    UserResolver,
    AuthService,
    { provide: HTTP_INTERCEPTORS, useClass: GlobalInterceptor, multi: true },
    // { provide: LocationStrategy, useClass: HashLocationStrategy },
    ToastService,
    NavMenuService,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
