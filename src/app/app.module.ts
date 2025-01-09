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
import {
  AdminComponent,
  EscortComponent,
  HomeComponent,
} from './components/features';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import {
  ContactUsComponent,
  DisclaimerComponent,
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
import { ProfileComponent } from './components/features/dashboard/escort/profile/profile.component';
import { ImagesComponent } from './components/features/dashboard/escort/images/images.component';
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
import { ReviewEscortComponent } from './components/features/dashboard/escort';
import { ScamAlertComponent } from './components/modules/scam-alert/scam-alert.component';
import { PrivacyPolicyComponent } from './components/modules/privacy-policy/privacy-policy.component';
import {
  GalleryComponent,
  SettingsComponent,
  UserProfileComponent,
} from './components/features/dashboard/escort/profile';
import { ForgotPasswordComponent } from './components/modules/forgot-password/forgot-password.component';
import { IsActiveDirective } from './shared/directives/is-active.directive';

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
