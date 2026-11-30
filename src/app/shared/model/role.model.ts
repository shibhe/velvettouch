export enum RoleType {
  ADMIN = 'ADMIN',
  ESCORT = 'ESCORT',
  SUPPORT = 'SUPPORT',
  SUPER_USER = 'SUPER_USER',
  VIEWER = 'VIEWER',
  VIP = 'VIP',
}

export enum RolePermission {
  MANAGE_ROLES = 'MANAGE_ROLES',
  VIEW_ROLES = 'VIEW_ROLES',
  ASSIGN_ROLES = 'ASSIGN_ROLES',
  ASSIGN_SUPER_USER_ROLE = 'ASSIGN_SUPER_USER_ROLE',
  MANAGE_USERS = 'MANAGE_USERS',
  VIEW_USERS = 'VIEW_USERS',
  DELETE_USERS = 'DELETE_USERS',
  RESET_USER_PASSWORDS = 'RESET_USER_PASSWORDS',
  MANAGE_SUBSCRIPTIONS = 'MANAGE_SUBSCRIPTIONS',
  MANAGE_OWN_PROFILE = 'MANAGE_OWN_PROFILE',
  MANAGE_GALLERY = 'MANAGE_GALLERY',
  VIEW_REVIEWS = 'VIEW_REVIEWS',
  WRITE_REVIEWS = 'WRITE_REVIEWS',
  ACCESS_ADMIN_DASHBOARD = 'ACCESS_ADMIN_DASHBOARD',
  ACCESS_SUPPORT_TOOLS = 'ACCESS_SUPPORT_TOOLS',
  ACCESS_VIP_FEATURES = 'ACCESS_VIP_FEATURES',
}

export interface ApiResponse<T> {
  response: T;
  success: boolean;
  message: string;
}

export interface RoleDto {
  roleId: number;
  roleName: string;
  roleDescription?: string;
  permissions: string[];
  userCount: number;
}

export interface CreateRoleRequest {
  roleName: string;
  roleDescription?: string;
}

export interface UpdateRoleRequest {
  roleId: number;
  roleName: string;
  roleDescription?: string;
}

export interface AssignUserRoleRequest {
  userId: number;
  roleId?: number;
  roleName?: string;
}

export interface UserRoleInfo {
  userId: number;
  nickName: string;
  phoneNumber: string;
  roleId: number;
  roleName: string;
  roleDescription?: string;
  permissions: string[];
}

export interface RoleTypeDefinition {
  id: number;
  roleName: string;
  description: string;
  permissions: string[];
}

export interface AdminUserItem {
  id: number;
  nickname: string;
  phoneNumber: string;
  city?: string;
  town?: string;
  roleId?: number;
  roleName?: string;
}

export interface RoleMetadata {
  type: RoleType;
  label: string;
  description: string;
  badgeClass: string;
  defaultRoute: string;
  dashboardShell: 'admin' | 'escort';
  permissions: RolePermission[];
}

export const ALL_ROLE_TYPES: RoleType[] = [
  RoleType.SUPER_USER,
  RoleType.ADMIN,
  RoleType.ESCORT,
  RoleType.SUPPORT,
  RoleType.VIEWER,
  RoleType.VIP,
];

export const ADMIN_SHELL_ROLES: RoleType[] = [
  RoleType.SUPER_USER,
  RoleType.ADMIN,
  RoleType.SUPPORT,
];

export const ESCORT_SHELL_ROLES: RoleType[] = [
  RoleType.ESCORT,
  RoleType.VIEWER,
  RoleType.VIP,
];

export const ROLE_CONFIGS: Record<RoleType, RoleMetadata> = {
  [RoleType.SUPER_USER]: {
    type: RoleType.SUPER_USER,
    label: 'Super User',
    description:
      'Full system access including role management and all administrative functions',
    badgeClass: 'bg-danger',
    defaultRoute: 'user/admin',
    dashboardShell: 'admin',
    permissions: [
      RolePermission.MANAGE_ROLES,
      RolePermission.VIEW_ROLES,
      RolePermission.ASSIGN_ROLES,
      RolePermission.ASSIGN_SUPER_USER_ROLE,
      RolePermission.MANAGE_USERS,
      RolePermission.VIEW_USERS,
      RolePermission.DELETE_USERS,
      RolePermission.RESET_USER_PASSWORDS,
      RolePermission.MANAGE_SUBSCRIPTIONS,
      RolePermission.MANAGE_OWN_PROFILE,
      RolePermission.MANAGE_GALLERY,
      RolePermission.VIEW_REVIEWS,
      RolePermission.WRITE_REVIEWS,
      RolePermission.ACCESS_ADMIN_DASHBOARD,
      RolePermission.ACCESS_SUPPORT_TOOLS,
      RolePermission.ACCESS_VIP_FEATURES,
    ],
  },
  [RoleType.ADMIN]: {
    type: RoleType.ADMIN,
    label: 'Admin',
    description:
      'Administrative access to manage users, subscriptions, and moderate content',
    badgeClass: 'bg-primary',
    defaultRoute: 'user/admin',
    dashboardShell: 'admin',
    permissions: [
      RolePermission.VIEW_ROLES,
      RolePermission.ASSIGN_ROLES,
      RolePermission.MANAGE_USERS,
      RolePermission.VIEW_USERS,
      RolePermission.DELETE_USERS,
      RolePermission.RESET_USER_PASSWORDS,
      RolePermission.MANAGE_SUBSCRIPTIONS,
      RolePermission.MANAGE_OWN_PROFILE,
      RolePermission.VIEW_REVIEWS,
      RolePermission.ACCESS_ADMIN_DASHBOARD,
      RolePermission.ACCESS_SUPPORT_TOOLS,
    ],
  },
  [RoleType.ESCORT]: {
    type: RoleType.ESCORT,
    label: 'Escort',
    description:
      'Escort profile management including gallery, availability, and services',
    badgeClass: 'bg-info text-dark',
    defaultRoute: 'user/escort',
    dashboardShell: 'escort',
    permissions: [
      RolePermission.MANAGE_OWN_PROFILE,
      RolePermission.MANAGE_GALLERY,
      RolePermission.VIEW_REVIEWS,
    ],
  },
  [RoleType.SUPPORT]: {
    type: RoleType.SUPPORT,
    label: 'Support',
    description:
      'Customer support access to view users and assist with account issues',
    badgeClass: 'bg-warning text-dark',
    defaultRoute: 'user/admin',
    dashboardShell: 'admin',
    permissions: [
      RolePermission.VIEW_ROLES,
      RolePermission.VIEW_USERS,
      RolePermission.MANAGE_OWN_PROFILE,
      RolePermission.VIEW_REVIEWS,
      RolePermission.ACCESS_ADMIN_DASHBOARD,
      RolePermission.ACCESS_SUPPORT_TOOLS,
    ],
  },
  [RoleType.VIEWER]: {
    type: RoleType.VIEWER,
    label: 'Viewer',
    description:
      'Standard viewer access to browse profiles and submit reviews',
    badgeClass: 'bg-secondary',
    defaultRoute: 'user/escort',
    dashboardShell: 'escort',
    permissions: [
      RolePermission.MANAGE_OWN_PROFILE,
      RolePermission.VIEW_REVIEWS,
      RolePermission.WRITE_REVIEWS,
    ],
  },
  [RoleType.VIP]: {
    type: RoleType.VIP,
    label: 'VIP',
    description:
      'VIP member access with premium features and priority privileges',
    badgeClass: 'bg-success',
    defaultRoute: 'user/escort',
    dashboardShell: 'escort',
    permissions: [
      RolePermission.MANAGE_OWN_PROFILE,
      RolePermission.VIEW_REVIEWS,
      RolePermission.WRITE_REVIEWS,
      RolePermission.ACCESS_VIP_FEATURES,
    ],
  },
};

const LEGACY_ROLE_MAP: Record<string, RoleType> = {
  SUPER_USER: RoleType.SUPER_USER,
  SUPERUSER: RoleType.SUPER_USER,
  'SUPER USER': RoleType.SUPER_USER,
  ADMIN: RoleType.ADMIN,
  'ADMIN USER': RoleType.ADMIN,
  ADMINISTRATOR: RoleType.ADMIN,
  ESCORT: RoleType.ESCORT,
  'ESCORT USER': RoleType.ESCORT,
  'NORMAL USER': RoleType.ESCORT,
  SUPPORT: RoleType.SUPPORT,
  'SUPPORT USER': RoleType.SUPPORT,
  VIEWER: RoleType.VIEWER,
  'VIEWER USER': RoleType.VIEWER,
  VIP: RoleType.VIP,
  'VIP USER': RoleType.VIP,
};

export function normalizeRoleType(role?: string | null): RoleType | null {
  if (!role) {
    return null;
  }
  const trimmed = String(role).trim().toUpperCase();
  if (LEGACY_ROLE_MAP[trimmed]) {
    return LEGACY_ROLE_MAP[trimmed];
  }
  const underscored = trimmed.replace(/[\s-]+/g, '_');
  if (LEGACY_ROLE_MAP[underscored]) {
    return LEGACY_ROLE_MAP[underscored];
  }
  return Object.values(RoleType).includes(underscored as RoleType)
    ? (underscored as RoleType)
    : null;
}

export function getRoleLabel(role?: string | null): string {
  const normalized = normalizeRoleType(role);
  return normalized ? ROLE_CONFIGS[normalized].label : role || 'Unassigned';
}

export function getRoleBadgeClass(role?: string | null): string {
  const normalized = normalizeRoleType(role);
  return normalized ? ROLE_CONFIGS[normalized].badgeClass : 'bg-dark';
}

export function getDefaultRouteForRole(role?: string | null): string {
  const normalized = normalizeRoleType(role);
  return normalized ? ROLE_CONFIGS[normalized].defaultRoute : 'oln/home';
}

export function getDashboardShellForRole(
  role?: string | null
): 'admin' | 'escort' | null {
  const normalized = normalizeRoleType(role);
  return normalized ? ROLE_CONFIGS[normalized].dashboardShell : null;
}

export function getPermissionsForRole(role?: string | null): RolePermission[] {
  const normalized = normalizeRoleType(role);
  return normalized ? [...ROLE_CONFIGS[normalized].permissions] : [];
}

export function roleHasPermission(
  role: string | null | undefined,
  permission: RolePermission
): boolean {
  return getPermissionsForRole(role).includes(permission);
}

export function isAdminShellRole(role?: string | null): boolean {
  const normalized = normalizeRoleType(role);
  return normalized !== null && ADMIN_SHELL_ROLES.includes(normalized);
}

export function isEscortShellRole(role?: string | null): boolean {
  const normalized = normalizeRoleType(role);
  return normalized !== null && ESCORT_SHELL_ROLES.includes(normalized);
}
