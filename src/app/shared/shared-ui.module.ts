import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import {
  ActionButtonsComponent,
  CheckboxComponent,
  LoaderComponent,
  PaginationComponent,
  RadioComponent,
  TableComponent,
} from './components';
import { VideoCallComponent } from './components/video-call/video-call.component';
import { IsLoggedInDirective, PermissionDirective } from './directives';
import { IsActiveDirective } from './directives/is-active.directive';
import {
  GalleryComponent,
  ProfileComponent,
  SettingsComponent,
  UserProfileComponent,
} from '../components/features/dashboard/dashboards/escorts-dashboard/escort/profile';
import { SubscriptionManagerComponent } from '../components/features/dashboard/dashboards/escorts-dashboard/escort/profile/subscription-manager/subscription-manager.component';

const SHARED_DECLARATIONS = [
  PaginationComponent,
  TableComponent,
  CheckboxComponent,
  RadioComponent,
  ActionButtonsComponent,
  LoaderComponent,
  PermissionDirective,
  IsLoggedInDirective,
  IsActiveDirective,
  ProfileComponent,
  UserProfileComponent,
  SettingsComponent,
  GalleryComponent,
  SubscriptionManagerComponent,
  VideoCallComponent,
];

@NgModule({
  declarations: SHARED_DECLARATIONS,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NgbModule,
    NgTemplateOutlet,
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NgbModule,
    NgTemplateOutlet,
    ...SHARED_DECLARATIONS,
  ],
})
export class SharedUiModule {}
