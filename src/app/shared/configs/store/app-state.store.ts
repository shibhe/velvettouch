import { createAction, createReducer, on, props } from '@ngrx/store';
import { normalizeRoleType } from '../../model';

export interface AppState {
  token?: string;
  nickName?: string;
  phoneNumber?: string;
  role: string;
  id: any;
  userType: string;
  isActive: string | boolean;
  isAuthenticated: boolean;
  tokenExpiresAt: number | null;
  subscriptionTier: string;
  entitlements: string[];
  walletCreditBalance: number;
  maxGalleryPhotos: number;
  unreadMessages: number;
  unreadNotifications: number;
  lowDataMode: boolean;
  lastHydratedAt: number | null;
}

export function parseJwtExpMs(token?: string | null): number | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    const payload = JSON.parse(json);
    return typeof payload?.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isJwtExpired(token?: string | null, nowMs = Date.now()): boolean {
  const expMs = parseJwtExpMs(token);
  if (expMs === null) return false;
  return expMs <= nowMs;
}

export const setUserDetails = createAction(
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

/** Backwards-compatible alias for legacy dispatches. */
export const action = setUserDetails;

export const patchUserProfile = createAction(
  '[AppState] Patch User Profile',
  props<{
    nickName?: string;
    phoneNumber?: string;
    role?: string;
    isActive?: string | boolean;
    userType?: string;
  }>()
);

export const setSubscriptionSnapshot = createAction(
  '[AppState] Set Subscription Snapshot',
  props<{
    subscriptionTier: string;
    entitlements: string[];
    walletCreditBalance: number;
    maxGalleryPhotos: number;
  }>()
);

export const setUnreadCounts = createAction(
  '[AppState] Set Unread Counts',
  props<{
    unreadMessages?: number;
    unreadNotifications?: number;
  }>()
);

export const setLowDataMode = createAction(
  '[AppState] Set Low Data Mode',
  props<{ enabled: boolean }>()
);

export const clearUserSession = createAction('[AppState] Clear User Session');

export const initialState: AppState = {
  token: '',
  nickName: '',
  phoneNumber: '',
  role: '',
  id: '',
  isActive: false,
  userType: '',
  isAuthenticated: false,
  tokenExpiresAt: null,
  subscriptionTier: 'FREE',
  entitlements: [],
  walletCreditBalance: 0,
  maxGalleryPhotos: 4,
  unreadMessages: 0,
  unreadNotifications: 0,
  lowDataMode: false,
  lastHydratedAt: null,
};

function normalizeActiveFlag(val: string | boolean | undefined): boolean {
  if (typeof val === 'boolean') return val;
  return String(val || '').trim().toLowerCase() === 'true';
}

export const tokenReducer = createReducer(
  initialState,
  on(
    setUserDetails,
    (state, { token, nickName, phoneNumber, role, id, isActive, userType }) => {
      const cleanToken = token || '';
      const expired = isJwtExpired(cleanToken);
      const effectiveToken = expired ? '' : cleanToken;
      const normalizedRole = normalizeRoleType(role) || role || '';
      return {
        ...state,
        token: effectiveToken,
        nickName: expired ? '' : nickName || '',
        phoneNumber: expired ? '' : phoneNumber || '',
        role: expired ? '' : normalizedRole,
        id: expired ? '' : id ?? '',
        isActive: expired ? false : normalizeActiveFlag(isActive),
        userType: expired ? '' : userType || '',
        isAuthenticated: !!effectiveToken && !!(nickName || id),
        tokenExpiresAt: parseJwtExpMs(effectiveToken),
        lastHydratedAt: Date.now(),
      };
    }
  ),
  on(patchUserProfile, (state, patch) => ({
    ...state,
    nickName: patch.nickName !== undefined ? patch.nickName : state.nickName,
    phoneNumber:
      patch.phoneNumber !== undefined ? patch.phoneNumber : state.phoneNumber,
    role:
      patch.role !== undefined
        ? normalizeRoleType(patch.role) || patch.role
        : state.role,
    isActive:
      patch.isActive !== undefined
        ? normalizeActiveFlag(patch.isActive)
        : state.isActive,
    userType: patch.userType !== undefined ? patch.userType : state.userType,
  })),
  on(
    setSubscriptionSnapshot,
    (
      state,
      { subscriptionTier, entitlements, walletCreditBalance, maxGalleryPhotos }
    ) => ({
      ...state,
      subscriptionTier: (subscriptionTier || 'FREE').toUpperCase(),
      entitlements: Array.isArray(entitlements) ? [...entitlements] : [],
      walletCreditBalance: Number(walletCreditBalance) || 0,
      maxGalleryPhotos: Number(maxGalleryPhotos) || 4,
    })
  ),
  on(setUnreadCounts, (state, { unreadMessages, unreadNotifications }) => ({
    ...state,
    unreadMessages:
      unreadMessages !== undefined
        ? Math.max(0, unreadMessages)
        : state.unreadMessages,
    unreadNotifications:
      unreadNotifications !== undefined
        ? Math.max(0, unreadNotifications)
        : state.unreadNotifications,
  })),
  on(setLowDataMode, (state, { enabled }) => ({
    ...state,
    lowDataMode: !!enabled,
  })),
  on(clearUserSession, (state) => ({
    ...initialState,
    lowDataMode: state.lowDataMode,
  }))
);
