import {
  RolePermission,
  RoleType,
  getDefaultRouteForRole,
  getPermissionsForRole,
  isAdminShellRole,
  isEscortShellRole,
  normalizeRoleType,
  roleHasPermission,
} from './role.model';

describe('RoleType RBAC model helpers', () => {
  it('normalizes canonical and legacy role names', () => {
    expect(normalizeRoleType('SUPER_USER')).toBe(RoleType.SUPER_USER);
    expect(normalizeRoleType('Super User')).toBe(RoleType.SUPER_USER);
    expect(normalizeRoleType('Admin User')).toBe(RoleType.ADMIN);
    expect(normalizeRoleType('Normal User')).toBe(RoleType.ESCORT);
    expect(normalizeRoleType('support')).toBe(RoleType.SUPPORT);
    expect(normalizeRoleType('Viewer User')).toBe(RoleType.VIEWER);
    expect(normalizeRoleType('VIP')).toBe(RoleType.VIP);
    expect(normalizeRoleType('unknown_role')).toBeNull();
  });

  it('routes admin shell roles to user/admin and escort/viewer/vip to user/escort', () => {
    expect(getDefaultRouteForRole(RoleType.SUPER_USER)).toBe('user/admin');
    expect(getDefaultRouteForRole(RoleType.ADMIN)).toBe('user/admin');
    expect(getDefaultRouteForRole(RoleType.SUPPORT)).toBe('user/admin');
    expect(getDefaultRouteForRole(RoleType.ESCORT)).toBe('user/escort');
    expect(getDefaultRouteForRole(RoleType.VIEWER)).toBe('user/escort');
    expect(getDefaultRouteForRole(RoleType.VIP)).toBe('user/escort');

    expect(isAdminShellRole(RoleType.SUPPORT)).toBeTrue();
    expect(isEscortShellRole(RoleType.VIP)).toBeTrue();
  });

  it('enforces granular permissions per role', () => {
    expect(roleHasPermission(RoleType.SUPER_USER, RolePermission.MANAGE_ROLES)).toBeTrue();
    expect(roleHasPermission(RoleType.ADMIN, RolePermission.MANAGE_ROLES)).toBeFalse();
    expect(roleHasPermission(RoleType.VIP, RolePermission.ACCESS_VIP_FEATURES)).toBeTrue();
    expect(roleHasPermission(RoleType.VIEWER, RolePermission.ACCESS_VIP_FEATURES)).toBeFalse();
    expect(getPermissionsForRole(RoleType.ESCORT)).toContain(RolePermission.MANAGE_GALLERY);
  });
});
