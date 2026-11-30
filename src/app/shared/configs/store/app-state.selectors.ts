import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AppState, isJwtExpired } from './app-state.store';

export const selectAppState = createFeatureSelector<AppState>('state');

export const selectAuthToken = createSelector(
  selectAppState,
  (state) => state?.token || ''
);

export const selectIsTokenExpired = createSelector(selectAuthToken, (token) =>
  isJwtExpired(token)
);

export const selectIsAuthenticated = createSelector(
  selectAppState,
  (state) =>
    !!state?.token &&
    !isJwtExpired(state.token) &&
    !!(state.nickName || state.id)
);

export const selectCurrentUserId = createSelector(selectAppState, (state) =>
  Number(state?.id || 0)
);

export const selectCurrentUserNickName = createSelector(
  selectAppState,
  (state) => state?.nickName || ''
);

export const selectCurrentUserRole = createSelector(
  selectAppState,
  (state) => state?.role || ''
);

export const selectSubscriptionTier = createSelector(
  selectAppState,
  (state) => state?.subscriptionTier || 'FREE'
);

export const selectEntitlements = createSelector(
  selectAppState,
  (state) => state?.entitlements || []
);

export const selectHasEntitlement = (featureKey: string) =>
  createSelector(selectEntitlements, (entitlements) =>
    entitlements.includes((featureKey || '').toUpperCase())
  );

export const selectWalletCreditBalance = createSelector(
  selectAppState,
  (state) => state?.walletCreditBalance || 0
);

export const selectMaxGalleryPhotos = createSelector(
  selectAppState,
  (state) => state?.maxGalleryPhotos || 4
);

export const selectUnreadMessages = createSelector(
  selectAppState,
  (state) => state?.unreadMessages || 0
);

export const selectUnreadNotifications = createSelector(
  selectAppState,
  (state) => state?.unreadNotifications || 0
);

export const selectTotalUnreadCount = createSelector(
  selectUnreadMessages,
  selectUnreadNotifications,
  (messages, notifications) => messages + notifications
);

export const selectLowDataMode = createSelector(
  selectAppState,
  (state) => !!state?.lowDataMode
);

