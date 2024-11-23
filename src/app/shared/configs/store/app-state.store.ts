import { createAction, createReducer, on, props } from '@ngrx/store';

export interface AppState {
  token?: string;
  nickName?: string;
  phoneNumber?: string;
  role?: string;
  id: any;
}

export const action = createAction(
  'SET_USER_DETAILS',
  props<{
    token: string;
    nickName: string;
    phoneNumber: string;
    role: string;
    id: any;
  }>()
);

export const initialState: AppState = {
  token: '',
  nickName: '',
  phoneNumber: '',
  role: '',
  id: '',
};

export const tokenReducer = createReducer(
  initialState,
  on(action, (state, { token, nickName, phoneNumber, role, id }) => {
    return {
      ...state,
      token: token,
      nickName: nickName,
      phoneNumber: phoneNumber,
      role: role,
      id: id,
    };
  })
);
