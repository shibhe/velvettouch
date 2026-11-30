import { INIT } from '@ngrx/store';
import {
  APP_STATE_STORAGE_KEY,
  clearUserSession,
  hydrationMetaReducer,
  initialState,
  isJwtExpired,
  parseJwtExpMs,
  patchUserProfile,
  readPersistedAppState,
  selectCurrentUserRole,
  selectHasEntitlement,
  selectIsAuthenticated,
  selectMaxGalleryPhotos,
  selectSubscriptionTier,
  selectTotalUnreadCount,
  setLowDataMode,
  setSubscriptionSnapshot,
  setUnreadCounts,
  setUserDetails,
  tokenReducer,
} from './index';

function makeJwt(expSeconds: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ exp: expSeconds, sub: '42' }));
  return `${header}.${payload}.signature`;
}

describe('AppState Store, Selectors & Persistence Meta-Reducer', () => {
  beforeEach(() => {
    localStorage.removeItem(APP_STATE_STORAGE_KEY);
  });

  afterEach(() => {
    localStorage.removeItem(APP_STATE_STORAGE_KEY);
  });

  it('should normalize roles, extract JWT expiry, and reject expired JWTs on setUserDetails', () => {
    const validToken = makeJwt(Math.floor(Date.now() / 1000) + 3600);
    const active = tokenReducer(
      initialState,
      setUserDetails({
        token: validToken,
        nickName: 'Sasha',
        phoneNumber: '0821234567',
        role: 'Normal User',
        id: 10,
        isActive: 'true',
        userType: 'ESCORT',
      })
    );

    expect(active.role).toBe('ESCORT');
    expect(active.isActive).toBeTrue();
    expect(active.isAuthenticated).toBeTrue();
    expect(active.tokenExpiresAt).toBe(parseJwtExpMs(validToken));
    expect(selectIsAuthenticated.projector(active)).toBeTrue();
    expect(selectCurrentUserRole.projector(active)).toBe('ESCORT');

    const expiredToken = makeJwt(Math.floor(Date.now() / 1000) - 60);
    expect(isJwtExpired(expiredToken)).toBeTrue();
    const rejected = tokenReducer(
      initialState,
      setUserDetails({
        token: expiredToken,
        nickName: 'Expired',
        phoneNumber: '0820000000',
        role: 'ESCORT',
        id: 11,
        isActive: true,
        userType: 'ESCORT',
      })
    );
    expect(rejected.token).toBe('');
    expect(rejected.isAuthenticated).toBeFalse();
  });

  it('should support partial profile updates, subscription snapshots, and unread counts', () => {
    const validToken = makeJwt(Math.floor(Date.now() / 1000) + 3600);
    let state = tokenReducer(
      initialState,
      setUserDetails({
        token: validToken,
        nickName: 'Sasha',
        phoneNumber: '0821112222',
        role: 'ESCORT',
        id: 10,
        isActive: true,
        userType: 'ESCORT',
      })
    );

    state = tokenReducer(state, patchUserProfile({ nickName: 'Sasha VIP' }));
    expect(state.nickName).toBe('Sasha VIP');
    expect(state.token).toBe(validToken);

    state = tokenReducer(
      state,
      setSubscriptionSnapshot({
        subscriptionTier: 'ELITE',
        entitlements: ['CLIENT_CRM', 'VIDEO_CALLS', 'INCOME_LEDGER'],
        walletCreditBalance: 180,
        maxGalleryPhotos: 25,
      })
    );
    expect(selectSubscriptionTier.projector(state)).toBe('ELITE');
    expect(selectMaxGalleryPhotos.projector(state)).toBe(25);
    expect(selectHasEntitlement('VIDEO_CALLS').projector(state.entitlements)).toBeTrue();
    expect(selectHasEntitlement('CITY_HERO_PRIORITY').projector(state.entitlements)).toBeFalse();

    state = tokenReducer(state, setUnreadCounts({ unreadMessages: 3, unreadNotifications: 2 }));
    expect(selectTotalUnreadCount.projector(state.unreadMessages, state.unreadNotifications)).toBe(5);
  });

  it('should clear user session while preserving lowDataMode preference', () => {
    let state = tokenReducer(initialState, setLowDataMode({ enabled: true }));
    state = tokenReducer(
      state,
      setUserDetails({
        token: 'dev-token',
        nickName: 'Zuri',
        phoneNumber: '0829998888',
        role: 'VIP',
        id: 22,
        isActive: true,
        userType: 'VIP',
      })
    );

    const cleared = tokenReducer(state, clearUserSession());
    expect(cleared.token).toBe('');
    expect(cleared.isAuthenticated).toBeFalse();
    expect(cleared.subscriptionTier).toBe('FREE');
    expect(cleared.lowDataMode).toBeTrue();
  });

  it('should persist state, rehydrate on INIT, and purge expired tokens via hydrationMetaReducer', () => {
    const validToken = makeJwt(Math.floor(Date.now() / 1000) + 3600);
    const wrapped = hydrationMetaReducer((root, act) => ({
      state: tokenReducer(root?.state, act),
    }));

    const afterLogin = wrapped(
      { state: initialState },
      setUserDetails({
        token: validToken,
        nickName: 'Amara',
        phoneNumber: '0831234567',
        role: 'ESCORT',
        id: 7,
        isActive: true,
        userType: 'ESCORT',
      })
    );
    expect(afterLogin.state.nickName).toBe('Amara');
    expect(localStorage.getItem(APP_STATE_STORAGE_KEY)).toContain('Amara');

    // Rehydrate on fresh INIT
    const rehydrated = wrapped(undefined, { type: INIT });
    expect(rehydrated.state.nickName).toBe('Amara');
    expect(rehydrated.state.isAuthenticated).toBeTrue();

    // Clear removes localStorage entry
    wrapped(rehydrated, clearUserSession());
    expect(localStorage.getItem(APP_STATE_STORAGE_KEY)).toBeNull();

    // Expired JWT stored in localStorage is automatically purged
    const expiredToken = makeJwt(Math.floor(Date.now() / 1000) - 30);
    localStorage.setItem(
      APP_STATE_STORAGE_KEY,
      JSON.stringify({ token: expiredToken, nickName: 'Stale', role: 'ESCORT' })
    );
    expect(readPersistedAppState()).toBeNull();
    expect(localStorage.getItem(APP_STATE_STORAGE_KEY)).toBeNull();
  });
});

