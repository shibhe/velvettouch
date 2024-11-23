import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { EscortComponent, ProfileComponent } from '../escort';
import { EscortRoleGuard } from 'src/app/shared/guard';

const routes: Routes = [
  {
    path: '',
    component: EscortComponent,
    canActivate: [EscortRoleGuard],
    // children: [
    //   {
    //     path: '',
    //     redirectTo: '/escorts',
    //     pathMatch: 'full',
    //   },
    //   {
    //     path: '',
    //     redirectTo: 'escorts',
    //     component: ProfileComponent,
    //   },
    // ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EscortRoutingModule {}
