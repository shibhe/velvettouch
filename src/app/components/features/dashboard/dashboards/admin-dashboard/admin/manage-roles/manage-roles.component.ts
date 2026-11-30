import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import {
  ALL_ROLE_TYPES,
  ROLE_CONFIGS,
  RoleDto,
  RolePermission,
  RoleType,
  UserRoleInfo,
  getRoleBadgeClass,
  getRoleLabel,
} from 'src/app/shared/model';
import {
  AuditLogItem,
  RoleFeaturesService,
  RoleService,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-manage-roles',
  templateUrl: './manage-roles.component.html',
  styleUrls: ['./manage-roles.component.scss'],
})
export class ManageRolesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  readonly RoleType = RoleType;
  readonly RolePermission = RolePermission;
  readonly allRoleTypes = ALL_ROLE_TYPES;
  readonly allPermissions = Object.values(RolePermission);
  readonly roleConfigs = ROLE_CONFIGS;

  roles: RoleDto[] = [];
  roleAuditLogs: AuditLogItem[] = [];
  selectedRole: RoleDto | null = null;
  usersInSelectedRole: UserRoleInfo[] = [];

  roleForm: FormGroup;
  editingRoleId: number | null = null;
  showForm = false;

  loading = false;
  loadingUsers = false;
  saving = false;
  feedbackMessage = '';
  feedbackSuccess = true;

  constructor(
    private fb: FormBuilder,
    private roleService: RoleService,
    private roleFeaturesService: RoleFeaturesService
  ) {
    this.roleForm = this.fb.group({
      roleName: ['', [Validators.required, Validators.maxLength(50)]],
      roleDescription: ['', [Validators.maxLength(100)]],
    });
  }

  ngOnInit(): void {
    this.loadRoles();
    this.loadRoleAuditLogs();
  }

  loadRoleAuditLogs(): void {
    this.roleFeaturesService
      .getRoleAuditLogs(50)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.roleAuditLogs = res?.response || [];
        },
      });
  }

  roleIncludesPermission(rt: RoleType, perm: RolePermission): boolean {
    return this.roleConfigs[rt].permissions.includes(perm);
  }

  get canManageRoles(): boolean {
    return this.roleService.hasPermission(RolePermission.MANAGE_ROLES);
  }

  get canAssignRoles(): boolean {
    return this.roleService.hasPermission(RolePermission.ASSIGN_ROLES);
  }

  loadRoles(): void {
    this.loading = true;
    this.roleService
      .getAllRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.roles = res?.response || [];
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.setFeedback(
            err?.error?.message || 'Failed to load roles.',
            false
          );
        },
      });
  }

  openCreateForm(): void {
    this.editingRoleId = null;
    this.roleForm.reset({ roleName: '', roleDescription: '' });
    this.showForm = true;
  }

  openEditForm(role: RoleDto): void {
    this.editingRoleId = role.roleId;
    this.roleForm.patchValue({
      roleName: role.roleName,
      roleDescription: role.roleDescription || '',
    });
    this.showForm = true;
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingRoleId = null;
    this.roleForm.reset();
  }

  saveRole(): void {
    if (this.roleForm.invalid) {
      this.roleForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    const { roleName, roleDescription } = this.roleForm.value;

    const request$ =
      this.editingRoleId !== null
        ? this.roleService.updateRole(this.editingRoleId, {
            roleId: this.editingRoleId,
            roleName,
            roleDescription,
          })
        : this.roleService.createRole({ roleName, roleDescription });

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.saving = false;
        if (res?.success) {
          this.setFeedback(
            res.message ||
              (this.editingRoleId !== null
                ? 'Role updated successfully.'
                : 'Role created successfully.'),
            true
          );
          this.cancelForm();
          this.loadRoles();
        } else {
          this.setFeedback(res?.message || 'Unable to save role.', false);
        }
      },
      error: (err) => {
        this.saving = false;
        this.setFeedback(
          err?.error?.message || 'Error while saving role.',
          false
        );
      },
    });
  }

  deleteRole(role: RoleDto): void {
    if (role.userCount > 0) {
      this.setFeedback(
        `Cannot delete ${role.roleName} while ${role.userCount} user(s) are assigned to it.`,
        false
      );
      return;
    }

    if (!confirm(`Delete role "${role.roleName}"?`)) {
      return;
    }

    this.roleService
      .deleteRole(role.roleId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res?.success) {
            this.setFeedback(res.message || 'Role deleted.', true);
            if (this.selectedRole?.roleId === role.roleId) {
              this.selectedRole = null;
              this.usersInSelectedRole = [];
            }
            this.loadRoles();
          } else {
            this.setFeedback(res?.message || 'Failed to delete role.', false);
          }
        },
        error: (err) => {
          this.setFeedback(
            err?.error?.message || 'Failed to delete role.',
            false
          );
        },
      });
  }

  seedRoles(): void {
    this.saving = true;
    this.roleService
      .seedDefaultRoles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.saving = false;
          if (res?.success) {
            this.roles = res.response || [];
            this.setFeedback(
              'All canonical RoleType roles synced successfully.',
              true
            );
          } else {
            this.setFeedback(res?.message || 'Failed to seed roles.', false);
          }
        },
        error: (err) => {
          this.saving = false;
          this.setFeedback(
            err?.error?.message || 'Failed to seed roles.',
            false
          );
        },
      });
  }

  viewUsersForRole(role: RoleDto): void {
    this.selectedRole = role;
    this.loadingUsers = true;
    this.usersInSelectedRole = [];

    this.roleService
      .getUsersByRole(role.roleId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.usersInSelectedRole = res?.response || [];
          this.loadingUsers = false;
        },
        error: (err) => {
          this.loadingUsers = false;
          this.setFeedback(
            err?.error?.message || 'Failed to load users for this role.',
            false
          );
        },
      });
  }

  reassignUserRole(user: UserRoleInfo, newRoleId: number): void {
    if (!newRoleId || Number(newRoleId) === user.roleId) {
      return;
    }

    this.roleService
      .assignRoleToUser({ userId: user.userId, roleId: Number(newRoleId) })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res?.success) {
            this.setFeedback(
              `Updated ${user.nickName}'s role to ${res.response?.roleName}.`,
              true
            );
            this.loadRoles();
            if (this.selectedRole) {
              this.viewUsersForRole(this.selectedRole);
            }
          } else {
            this.setFeedback(res?.message || 'Failed to assign role.', false);
          }
        },
        error: (err) => {
          this.setFeedback(
            err?.error?.message || 'Failed to assign role.',
            false
          );
        },
      });
  }

  canAssign(roleName: string): boolean {
    return this.roleService.canAssignRole(roleName);
  }

  getBadgeClass(roleName: string): string {
    return getRoleBadgeClass(roleName);
  }

  getLabel(roleName: string): string {
    return getRoleLabel(roleName);
  }

  private setFeedback(message: string, success: boolean): void {
    this.feedbackMessage = message;
    this.feedbackSuccess = success;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

