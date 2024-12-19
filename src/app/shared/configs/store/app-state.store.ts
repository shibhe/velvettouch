import { createAction, createReducer, on, props } from '@ngrx/store';

export interface AppState {
  token?: string;
  nickName?: string;
  phoneNumber?: string;
  role: string;
  id: any;
  userType: string;
  isActive: string | boolean;
}

export const action = createAction(
  'SET_USER_DETAILS',
  props<{
    token: string;
    nickName: string;
    phoneNumber: string;
    role: string;
    id: any;
    isActive: string | boolean;
    userType: string;
  }>()
);

export const initialState: AppState = {
  token: '',
  nickName: '',
  phoneNumber: '',
  role: '',
  id: '',
  isActive: false,
  userType: '',
};

export const tokenReducer = createReducer(
  initialState,
  on(
    action,
    (state, { token, nickName, phoneNumber, role, id, isActive, userType }) => {
      return {
        ...state,
        token: token,
        nickName: nickName,
        phoneNumber: phoneNumber,
        role: role,
        id: id,
        isActive: isActive,
        userType: userType,
      };
    }
  )
);
