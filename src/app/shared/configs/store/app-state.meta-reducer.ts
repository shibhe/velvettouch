import { ActionReducer, INIT, MetaReducer, UPDATE } from '@ngrx/store';
import { normalizeRoleType } from '../../model';
import {
  AppState,
  clearUserSession,
  initialState,
  isJwtExpired,
  parseJwtExpMs,
} from './app-state.store';

export const APP_STATE_STORAGE_KEY = 'appState';

export interface RootAppState {
  state: AppState;
}

export function readPersistedAppState(): AppState | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(APP_STATE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const token = String(parsed.token || '');
    if (token && isJwtExpired(token)) {
      localStorage.removeItem(APP_STATE_STORAGE_KEY);
      return null;
    }

    const role = normalizeRoleType(parsed.role) || parsed.role || '';
    const isActive =
      typeof parsed.isActive === 'boolean'
        ? parsed.isActive
        : String(parsed.isActive || '').trim().toLowerCase() === 'true';

    return {
      ...initialState,
      token,
      nickName: parsed.nickName || '',
      phoneNumber: parsed.phoneNumber || '',
      role,
      id: parsed.id ?? '',
      userType: parsed.userType || '',
      isActive,
      isAuthenticated: !!token && !!(parsed.nickName || parsed.id),
      tokenExpiresAt: parseJwtExpMs(token),
      subscriptionTier: (parsed.subscriptionTier || 'FREE').toUpperCase(),
      entitlements: Array.isArray(parsed.entitlements)
        ? parsed.entitlements
        : [],
      walletCreditBalance: Number(parsed.walletCreditBalance) || 0,
      maxGalleryPhotos: Number(parsed.maxGalleryPhotos) || 4,
      lowDataMode: !!parsed.lowDataMode,
      lastHydratedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

export function persistAppState(state: AppState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (!state.token && !state.nickName) {
      localStorage.removeItem(APP_STATE_STORAGE_KEY);
      return;
    }
    const snapshot = {
      token: state.token || '',
      nickName: state.nickName || '',
      phoneNumber: state.phoneNumber || '',
      role: state.role || '',
      id: state.id ?? '',
      userType: state.userType || '',
      isActive: state.isActive,
      subscriptionTier: state.subscriptionTier || 'FREE',
      entitlements: state.entitlements || [],
      walletCreditBalance: state.walletCreditBalance || 0,
      maxGalleryPhotos: state.maxGalleryPhotos || 4,
      lowDataMode: !!state.lowDataMode,
    };
    localStorage.setItem(APP_STATE_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function hydrationMetaReducer(
  reducer: ActionReducer<RootAppState>
): ActionReducer<RootAppState> {
  return (state, action) => {
    if (action.type === INIT || action.type === UPDATE) {
      const hydrated = readPersistedAppState();
      if (hydrated) {
        return { state: hydrated };
      }
    }

    const nextState = reducer(state, action);

    if (action.type === clearUserSession.type) {
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.removeItem(APP_STATE_STORAGE_KEY);
        } catch {}
      }
      return nextState;
    }

    if (nextState?.state && action.type !== INIT && action.type !== UPDATE) {
      persistAppState(nextState.state);
    }

    return nextState;
  };
}

export const metaReducers: MetaReducer<RootAppState>[] = [hydrationMetaReducer];

