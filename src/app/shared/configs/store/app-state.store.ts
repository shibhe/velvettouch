import { createAction, createReducer, on, props } from '@ngrx/store';

export interface AppState {
  token?: string;
}

export const action = createAction('SET_TOKEN', props<{ token: string }>());

export const initialState: AppState = {
  token: '',
};

export const tokenReducer = createReducer(
  initialState,
  on(action, (state, { token }) => {
    return { ...state, token: token };
  })
);
