import {
  Directive,
  Input,
  OnDestroy,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import {
  RolePermission,
  RoleType,
  getPermissionsForRole,
  normalizeRoleType,
} from '../model';

type RoleOrPermission = RoleType | RolePermission | string;

@Directive({
  selector: '[olnPermission]',
})
export class PermissionDirective implements OnDestroy {
  private onDestroy$ = new Subject<void>();
  private allowedValues: RoleOrPermission[] = [];
  private currentRole: RoleType | null = null;
  private hasView = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private _store: Store
  ) {
    this._store.pipe(takeUntil(this.onDestroy$)).subscribe((user: any) => {
      this.currentRole = normalizeRoleType(user?.state?.role);
      this.updateView();
    });
  }

  /**
   * Usage:
   *  *olnPermission="[RoleType.SUPER_USER, RoleType.ADMIN]"
   *  *olnPermission="RoleType.SUPER_USER"
   *  *olnPermission="[RolePermission.MANAGE_ROLES]"
   */
  @Input('olnPermission') set olnPermission(
    rolesOrPermissions: RoleOrPermission | RoleOrPermission[] | null | undefined
  ) {
    this.allowedValues = Array.isArray(rolesOrPermissions)
      ? rolesOrPermissions
      : rolesOrPermissions
      ? [rolesOrPermissions]
      : [];
    this.updateView();
  }

  // Backward-compatible alias
  @Input('hasPermission') set hasPermission(
    rolesOrPermissions: RoleOrPermission | RoleOrPermission[] | null | undefined
  ) {
    this.olnPermission = rolesOrPermissions;
  }

  private updateView(): void {
    const allowed = this.isAuthorized();

    if (allowed && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!allowed && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }

  private isAuthorized(): boolean {
    if (!this.currentRole || this.allowedValues.length === 0) {
      return false;
    }

    const userPermissions = getPermissionsForRole(this.currentRole);
    const allPermissions = Object.values(RolePermission) as string[];

    return this.allowedValues.some((entry) => {
      const value = String(entry).trim().toUpperCase();
      if (allPermissions.includes(value)) {
        return userPermissions.includes(value as RolePermission);
      }
      const normalizedRole = normalizeRoleType(value);
      return normalizedRole !== null && normalizedRole === this.currentRole;
    });
  }

  ngOnDestroy(): void {
    this.onDestroy$.next();
    this.onDestroy$.complete();
  }
}
