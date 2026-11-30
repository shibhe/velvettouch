import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { metaReducers } from './app-state.meta-reducer';
import { tokenReducer } from './app-state.store';

@NgModule({
  imports: [
    StoreModule.forRoot(
      { state: tokenReducer },
      {
        metaReducers,
        runtimeChecks: {
          strictStateImmutability: true,
          strictActionImmutability: true,
        },
      }
    ),
  ],
})
export class AppStoreModule {}
