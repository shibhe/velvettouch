import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { Config } from '../configs/app-config';
import {
  ApiResponse,
  AssignUserRoleRequest,
  CreateRoleRequest,
  RoleDto,
  RolePermission,
  RoleType,
  RoleTypeDefinition,
  UpdateRoleRequest,
  UserRoleInfo,
  getPermissionsForRole,
  normalizeRoleType,
} from '../model';

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  private readonly baseUrl = `${Config.baseUrl}Role`;
  private readonly currentRoleSubject = new BehaviorSubject<RoleType | null>(
    null
  );

  readonly currentRole$: Observable<RoleType | null> =
    this.currentRoleSubject.asObservable();

  readonly currentPermissions$: Observable<RolePermission[]> =
    this.currentRole$.pipe(map((role) => getPermissionsForRole(role)));

  constructor(private http: HttpClient, private _store: Store) {
    this._store.subscribe((value: any) => {
      const normalized = normalizeRoleType(value?.state?.role);
      if (normalized !== this.currentRoleSubject.value) {
        this.currentRoleSubject.next(normalized);
      }
    });
  }

  // --- API Endpoints ---

  getAllRoles(): Observable<ApiResponse<RoleDto[]>> {
    return this.http.get<ApiResponse<RoleDto[]>>(`${this.baseUrl}`);
  }

  getRoleTypes(): Observable<ApiResponse<RoleTypeDefinition[]>> {
    return this.http.get<ApiResponse<RoleTypeDefinition[]>>(
      `${this.baseUrl}/types`
    );
  }

  getMyRole(): Observable<ApiResponse<UserRoleInfo>> {
    return this.http.get<ApiResponse<UserRoleInfo>>(`${this.baseUrl}/my-role`);
  }

  getRoleById(id: number): Observable<ApiResponse<RoleDto>> {
    return this.http.get<ApiResponse<RoleDto>>(`${this.baseUrl}/${id}`);
  }

  getRoleByName(roleName: string): Observable<ApiResponse<RoleDto>> {
    return this.http.get<ApiResponse<RoleDto>>(
      `${this.baseUrl}/by-name/${encodeURIComponent(roleName)}`
    );
  }

  getUserRole(userId: number): Observable<ApiResponse<UserRoleInfo>> {
    return this.http.get<ApiResponse<UserRoleInfo>>(
      `${this.baseUrl}/user/${userId}`
    );
  }

  getUsersByRole(roleId: number): Observable<ApiResponse<UserRoleInfo[]>> {
    return this.http.get<ApiResponse<UserRoleInfo[]>>(
      `${this.baseUrl}/${roleId}/users`
    );
  }

  getUsersByRoleName(
    roleName: string
  ): Observable<ApiResponse<UserRoleInfo[]>> {
    return this.http.get<ApiResponse<UserRoleInfo[]>>(
      `${this.baseUrl}/by-name/${encodeURIComponent(roleName)}/users`
    );
  }

  createRole(payload: CreateRoleRequest): Observable<ApiResponse<RoleDto>> {
    return this.http.post<ApiResponse<RoleDto>>(`${this.baseUrl}`, payload);
  }

  updateRole(
    id: number,
    payload: UpdateRoleRequest
  ): Observable<ApiResponse<RoleDto>> {
    return this.http.put<ApiResponse<RoleDto>>(
      `${this.baseUrl}/${id}`,
      payload
    );
  }

  deleteRole(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/${id}`);
  }

  assignRoleToUser(
    payload: AssignUserRoleRequest
  ): Observable<ApiResponse<UserRoleInfo>> {
    return this.http.put<ApiResponse<UserRoleInfo>>(
      `${this.baseUrl}/assign`,
      payload
    );
  }

  seedDefaultRoles(): Observable<ApiResponse<RoleDto[]>> {
    return this.http.post<ApiResponse<RoleDto[]>>(`${this.baseUrl}/seed`, {});
  }

  // --- Client-side RBAC Helpers ---

  getCurrentRole(): RoleType | null {
    if (this.currentRoleSubject.value) {
      return this.currentRoleSubject.value;
    }
    try {
      const saved = JSON.parse(localStorage.getItem('appState') || '{}');
      return normalizeRoleType(saved?.role);
    } catch {
      return null;
    }
  }

  hasRole(role: RoleType): boolean {
    return this.getCurrentRole() === role;
  }

  hasAnyRole(roles: RoleType[]): boolean {
    const current = this.getCurrentRole();
    return current !== null && roles.includes(current);
  }

  hasPermission(permission: RolePermission): boolean {
    return getPermissionsForRole(this.getCurrentRole()).includes(permission);
  }

  hasAnyPermission(permissions: RolePermission[]): boolean {
    const userPerms = getPermissionsForRole(this.getCurrentRole());
    return permissions.some((p) => userPerms.includes(p));
  }

  canAssignRole(targetRole: RoleType | string): boolean {
    const actor = this.getCurrentRole();
    if (!actor) {
      return false;
    }
    if (actor === RoleType.SUPER_USER) {
      return true;
    }
    if (actor === RoleType.ADMIN) {
      return normalizeRoleType(targetRole) !== RoleType.SUPER_USER;
    }
    return false;
  }
}

