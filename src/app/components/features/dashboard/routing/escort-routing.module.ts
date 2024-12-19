import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { EscortComponent, ProfileComponent } from '../escort';
import { EscortRoleGuard } from 'src/app/shared/guard';

const routes: Routes = [
  {
    path: '',
    canActivate: [EscortRoleGuard],
    children: [
      {
        path: 'escorts',
        component: EscortComponent,
      },
      {
        path: '',
        redirectTo: 'profile',
        component: ProfileComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EscortRoutingModule {}
