import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { AppRoutingModule } from './routing/app-routing.module';
import { AppComponent } from './app.component';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonService, PopUpModule, ToastService } from './shared/services';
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
import { PermissionDirective } from './shared/directives/permission.directive';
import { GoogleMapsModule } from '@angular/google-maps';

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
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    AppStoreModule,
    HttpClientModule,
    ReactiveFormsModule,
    NgbModule,
    PopUpModule,
    GoogleMapsModule
  ],
  exports: [],
  providers: [
    CommonService,
    GlobalResolver,
    UserResolver,
    { provide: HTTP_INTERCEPTORS, useClass: GlobalInterceptor, multi: true },
    { provide: LocationStrategy, useClass: HashLocationStrategy },
    ToastService,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
