import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './routing/app-routing.module';
import { AppComponent } from './app.component';
import { ReactiveFormsModule } from '@angular/forms';
import { PopUpModule } from './shared/services';
import {
  AdminComponent,
  EscortComponent,
  HomeComponent,
} from './components/features';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { LoginComponent, RegisterComponent } from './components/modules';
import {
  PaginationComponent,
  TableComponent,
  CheckboxComponent,
  RadioComponent,
  CardsComponent,
  CardDetailComponent,
  SidebarComponent,
  ActionButtonsComponent,
  TermsAndConditionsComponent,
  NavComponent,
  MainComponent,
  TopEscortsComponent,
  FooterComponent,
  PopUpComponent,
  LoaderComponent,
} from './shared/components';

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
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    NgbModule,
    PopUpModule,
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
