import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './routing/app-routing.module';
import { AppComponent } from './app.component';
import { ReactiveFormsModule } from '@angular/forms';
import { EscortComponent } from './components/features/dashboard/escort/escort.component';
import { AdminComponent } from './components/features/dashboard/admin/admin.component';
import { HomeComponent } from './components/features/home/home.component';
import { PaginationComponent } from './shared/components/pagination/pagination.component';
import { TableComponent } from './shared/components/table/table.component';
import { CheckboxComponent } from './shared/components/checkbox/checkbox.component';
import { RadioComponent } from './shared/components/radio/radio.component';
import { CardsComponent } from './shared/components/cards/cards.component';
import { CardDetailComponent } from './shared/components/cards/card-detail/card-detail.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { ActionButtonsComponent } from './shared/components/action-buttons/action-buttons.component';
import { TermsAndConditionsComponent } from './shared/components/terms-and-conditions/terms-and-conditions.component';
import { LoginComponent } from './components/modules/login/login.component';
import { RegisterComponent } from './components/modules/register/register.component';
import { NavComponent } from './shared/components/nav/nav.component';
import { MainComponent } from './shared/components/main/main.component';
import { TopEscortsComponent } from './shared/components/top-escorts/top-escorts.component';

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
    TopEscortsComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
