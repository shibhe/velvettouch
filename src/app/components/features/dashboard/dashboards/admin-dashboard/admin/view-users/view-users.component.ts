import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  ALL_ROLE_TYPES,
  AdminUserItem,
  RoleDto,
  RolePermission,
  RoleType,
  getRoleBadgeClass,
  getRoleLabel,
} from 'src/app/shared/model';
import {
  CommonService,
  RoleFeaturesService,
  RoleService,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-view-users',
  templateUrl: './view-users.component.html',
  styleUrls: ['./view-users.component.scss'],
})
export class ViewUsersComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  readonly RoleType = RoleType;
  readonly RolePermission = RolePermission;
  readonly allRoleTypes = ALL_ROLE_TYPES;

  users: AdminUserItem[] = [];
  roles: RoleDto[] = [];
  selectedUserIds = new Set<number>();
  bulkTargetRoleId: number | null = null;
  bulkBusy = false;

  // Broadcast announcement state (ADMIN / SUPER_USER)
  showBroadcastPanel = false;
  broadcastTargetRole = 'ALL';
  broadcastTitle = '';
  broadcastMessage = '';
  broadcastSending = false;

  searchKeyword = '';
  selectedRoleFilter = '';
  loading = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private commonService: CommonService,
    private roleService: RoleService,
    private roleFeaturesService: RoleFeaturesService
  ) {}

  ngOnInit(): void {
    this.loadRoles();
    this.loadUsers();
  }

  get filteredUsers(): AdminUserItem[] {
    if (!this.selectedRoleFilter) {
      return this.users;
    }
    return this.users.filter(
      (u) => (u.roleName || '').toUpperCase() === this.selectedRoleFilter
    );
  }

  get canAssignRoles(): boolean {
    return this.roleService.hasPermission(RolePermission.ASSIGN_ROLES);
  }

  get allFilteredSelected(): boolean {
    return (
      this.filteredUsers.length > 0 &&
      this.filteredUsers.every((u) => this.selectedUserIds.has(u.id))
    );
  }

  toggleSelectAll(): void {
    if (this.allFilteredSelected) {
      this.filteredUsers.forEach((u) => this.selectedUserIds.delete(u.id));
    } else {
      this.filteredUsers.forEach((u) => this.selectedUserIds.add(u.id));
    }
  }

  toggleSelectUser(id: number): void {
    if (this.selectedUserIds.has(id)) {
      this.selectedUserIds.delete(id);
    } else {
      this.selectedUserIds.add(id);
    }
  }

  executeBulk(action: 'ACTIVATE' | 'DEACTIVATE' | 'ASSIGN_ROLE'): void {
    const userIds = Array.from(this.selectedUserIds);
    if (!userIds.length) return;
    if (action === 'ASSIGN_ROLE' && !this.bulkTargetRoleId) {
      this.feedbackSuccess = false;
      this.feedbackMessage = 'Choose a target role for bulk assignment.';
      return;
    }

    this.bulkBusy = true;
    this.roleFeaturesService
      .bulkUserAction({
        userIds,
        action,
        targetRoleId: action === 'ASSIGN_ROLE' ? Number(this.bulkTargetRoleId) : null,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.bulkBusy = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Bulk action completed.';
          if (res?.success) {
            this.selectedUserIds.clear();
            this.loadUsers();
          }
        },
        error: (err) => {
          this.bulkBusy = false;
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Bulk action failed.';
        },
      });
  }

  exportCsv(): void {
    const rows = [
      ['ID', 'Nickname', 'Phone', 'Town', 'City', 'Role'],
      ...this.filteredUsers.map((u) => [
        String(u.id),
        (u.nickname || '').replace(/"/g, '""'),
        (u.phoneNumber || '').replace(/"/g, '""'),
        (u.town || '').replace(/"/g, '""'),
        (u.city || '').replace(/"/g, '""'),
        (u.roleName || '').replace(/"/g, '""'),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `velvettouch-users-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  sendBroadcast(): void {
    if (!this.broadcastTitle.trim() || !this.broadcastMessage.trim()) return;
    this.broadcastSending = true;
    this.roleFeaturesService
      .broadcastToRole({
        targetRole: this.broadcastTargetRole,
        title: this.broadcastTitle.trim(),
        message: this.broadcastMessage.trim(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.broadcastSending = false;
          this.feedbackSuccess = !!res?.success;
          this.feedbackMessage = res?.message || 'Broadcast sent.';
          if (res?.success) {
            this.broadcastTitle = '';
            this.broadcastMessage = '';
            this.showBroadcastPanel = false;
          }
        },
        error: (err) => {
          this.broadcastSending = false;
          this.feedbackSuccess = false;
          this.feedbackMessage = err?.error?.message || 'Broadcast failed.';
        },
      });
  }

  loadRoles(): void {
    this.roleService
      .getAllRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.roles = res?.response || [];
        },
      });
  }

  loadUsers(): void {
    this.loading = true;
    this.commonService
      .getAdminUsers(this.searchKeyword.trim() || undefined)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.users = res?.response || [];
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.feedbackMessage = err?.error?.message || 'Failed to load users.';
          this.feedbackSuccess = false;
        },
      });
  }

  onRoleChange(user: AdminUserItem, newRoleId: number): void {
    const targetId = Number(newRoleId);
    if (!targetId || targetId === user.roleId) {
      return;
    }

    this.roleService
      .assignRoleToUser({ userId: user.id, roleId: targetId })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res?.success) {
            user.roleId = res.response?.roleId;
            user.roleName = res.response?.roleName;
            this.feedbackMessage = `Updated ${user.nickname}'s role to ${user.roleName}.`;
            this.feedbackSuccess = true;
          } else {
            this.feedbackMessage = res?.message || 'Failed to update user role.';
            this.feedbackSuccess = false;
          }
        },
        error: (err) => {
          this.feedbackMessage =
            err?.error?.message || 'Failed to update user role.';
          this.feedbackSuccess = false;
        },
      });
  }

  deleteUser(user: AdminUserItem): void {
    if (!confirm(`Delete user "${user.nickname}"?`)) {
      return;
    }

    this.commonService
      .deleteAdminUser(user.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          if (res?.success) {
            this.users = this.users.filter((u) => u.id !== user.id);
            this.selectedUserIds.delete(user.id);
            this.feedbackMessage = `Deleted user ${user.nickname}.`;
            this.feedbackSuccess = true;
          } else {
            this.feedbackMessage = res?.message || 'Failed to delete user.';
            this.feedbackSuccess = false;
          }
        },
        error: (err) => {
          this.feedbackMessage = err?.error?.message || 'Failed to delete user.';
          this.feedbackSuccess = false;
        },
      });
  }

  canAssign(roleName?: string): boolean {
    return roleName ? this.roleService.canAssignRole(roleName) : this.canAssignRoles;
  }

  getBadgeClass(roleName?: string): string {
    return getRoleBadgeClass(roleName);
  }

  getLabel(roleName?: string): string {
    return getRoleLabel(roleName);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
