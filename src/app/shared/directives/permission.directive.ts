import {
  Directive,
  Input,
  OnDestroy,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';

@Directive({
  selector: '[olnPermission]',
})
export class PermissionDirective implements OnDestroy {
  private onDestroy$ = new Subject<boolean>();
  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private _store: Store
  ) {}

  // how to use in your html *hasPermission="'admin'"
  @Input('hasPermission') set hasPermission(role: any) {
    this._store.pipe(takeUntil(this.onDestroy$)).subscribe((user: any) => {
      if (
        this.replaceWhiteSpaces(user?.state?.role) ===
        this.replaceWhiteSpaces(role)
      ) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      } else {
        this.viewContainer.clear();
      }
    });
  }

  replaceWhiteSpaces(str: string) {
    return str?.replace(/ /g, '').toLowerCase();
  }

  ngOnDestroy(): void {
    this.onDestroy$.next(true);
    this.onDestroy$.unsubscribe();
  }
}
