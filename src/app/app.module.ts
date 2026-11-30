import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './routing/app-routing.module';
import { AppComponent } from './app.component';
import {
  AdvertiserService,
  AuthService,
  BillingService,
  CommonService,
  DirectoryService,
  EliteService,
  EngagementService,
  NavMenuService,
  PlatformExtrasService,
  PopUpModule,
  PremiumService,
  RoleFeaturesService,
  RoleService,
  ToastService,
  TrustSafetyService,
} from './shared/services';
import {
  AgenciesComponent,
  ContactUsComponent,
  DisclaimerComponent,
  HomeComponent,
  LoginComponent,
  RegisterComponent,
  TermsAndConditionsComponent,
  TouringComponent,
} from './components/modules';
import {
  CardsComponent,
  CardDetailComponent,
  SidebarComponent,
  NavComponent,
  MainComponent,
  TopEscortsComponent,
  FooterComponent,
  PopUpComponent,
} from './shared/components';
import { GlobalResolver, UserResolver } from './shared/resolver';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AppStoreModule } from './shared/configs/store';
import { GlobalInterceptor } from './shared/interceptor';
import { EscortListComponent } from './components/modules/escort-list/escort-list.component';
import { CardListComponent } from './shared/components/cards/card-list/card-list.component';
import { DashboardMainComponent } from './components/features/dashboard/dashboard-main/dashboard-main.component';
import { BasicSearchComponent } from './shared/components/basic-search/basic-search.component';
import { EscortsDashboardComponent } from './components/features/dashboard/dashboards/escorts-dashboard/escorts-dashboard.component';
import { AdminDashboardComponent } from './components/features/dashboard/dashboards/admin-dashboard/admin-dashboard.component';
import { ReviewsComponent } from './shared/components/reviews/reviews.component';
import { ScamAlertComponent } from './components/modules/scam-alert/scam-alert.component';
import { PrivacyPolicyComponent } from './components/modules/privacy-policy/privacy-policy.component';
import { ForgotPasswordComponent } from './components/modules/forgot-password/forgot-password.component';
import { SharedUiModule } from './shared/shared-ui.module';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    CardsComponent,
    CardDetailComponent,
    SidebarComponent,
    TermsAndConditionsComponent,
    LoginComponent,
    RegisterComponent,
    NavComponent,
    MainComponent,
    TopEscortsComponent,
    FooterComponent,
    PopUpComponent,
    DisclaimerComponent,
    ContactUsComponent,
    EscortListComponent,
    CardListComponent,
    DashboardMainComponent,
    BasicSearchComponent,
    EscortsDashboardComponent,
    AdminDashboardComponent,
    ReviewsComponent,
    ScamAlertComponent,
    PrivacyPolicyComponent,
    ForgotPasswordComponent,
    AgenciesComponent,
    TouringComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    AppStoreModule,
    HttpClientModule,
    SharedUiModule,
    PopUpModule,
  ],
  exports: [SidebarComponent],
  providers: [
    CommonService,
    GlobalResolver,
    UserResolver,
    AuthService,
    { provide: HTTP_INTERCEPTORS, useClass: GlobalInterceptor, multi: true },
    ToastService,
    NavMenuService,
    RoleService,
    TrustSafetyService,
    DirectoryService,
    AdvertiserService,
    BillingService,
    EngagementService,
    PlatformExtrasService,
    RoleFeaturesService,
    PremiumService,
    EliteService,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
