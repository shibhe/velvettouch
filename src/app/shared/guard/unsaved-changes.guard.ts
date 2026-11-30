import { Injectable } from '@angular/core';
import { CanDeactivate } from '@angular/router';
import { Observable } from 'rxjs';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean | Observable<boolean>;
}

@Injectable({
  providedIn: 'root',
})
export class UnsavedChangesGuard implements CanDeactivate<HasUnsavedChanges> {
  canDeactivate(
    component: HasUnsavedChanges
  ): boolean | Observable<boolean> {
    if (!component || typeof component.hasUnsavedChanges !== 'function') {
      return true;
    }

    const result = component.hasUnsavedChanges();
    if (typeof result === 'boolean') {
      if (!result) return true;
      return window.confirm(
        'You have unsaved changes. Are you sure you want to leave this page?'
      );
    }
    return result;
  }
}
