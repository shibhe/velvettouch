import { NgModule } from '@angular/core';
import { Store, StoreModule } from '@ngrx/store';
import { tokenReducer } from './app-state.store';

@NgModule({
  imports: [StoreModule.forRoot({ state: tokenReducer })],
  providers: [Store],
})
export class AppStoreModule {}
