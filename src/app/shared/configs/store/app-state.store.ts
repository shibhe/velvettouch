import { createAction, createReducer, on, props } from '@ngrx/store';

export interface AppState {
  token?: string;
  nickName?: string;
  phoneNumber?: string;
  role?: string;
  id: any;
  isActive: boolean;
}

export const action = createAction(
  'SET_USER_DETAILS',
  props<{
    token: string;
    nickName: string;
    phoneNumber: string;
    role: string;
    id: any;
    isActive: boolean;
  }>()
);

export const initialState: AppState = {
  token: '',
  nickName: '',
  phoneNumber: '',
  role: '',
  id: '',
  isActive: false,
};

export const tokenReducer = createReducer(
  initialState,
  on(action, (state, { token, nickName, phoneNumber, role, id, isActive }) => {
    return {
      ...state,
      token: token,
      nickName: nickName,
      phoneNumber: phoneNumber,
      role: role,
      id: id,
      isActive: false,
    };
  })
);
