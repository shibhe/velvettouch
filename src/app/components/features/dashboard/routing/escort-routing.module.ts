import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { EscortComponent } from '../escort/escort.component';

const escortRoutes: Routes = [
  {
    path: '',
    component: EscortComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(escortRoutes)],
  exports: [RouterModule],
})
export class EscortRoutingModule {}
