import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from '../admin/admin.component';
import { NgModule } from '@angular/core';

const adminRoutes: Routes = [
  {
    path: '',
    redirectTo: 'overview',
    pathMatch: 'full',
  },
  {
    path: 'overview',
    data: {
      title: 'Overview | VelvetTouch.co.za',
    },
    component: AdminComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(adminRoutes)],
  exports: [RouterModule],
})
export class AdminRoutingModule {}
