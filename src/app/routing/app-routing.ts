import { Routes } from '@angular/router';
import { MainComponent } from '../shared/components/main/main.component';
import { HomeComponent } from '../components/features/home/home.component';

export const routes: Routes = [
  {
    path: '',
    component: MainComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
      },
      {
        path: 'home',
        component: HomeComponent,
      },
    ],
  },
];
