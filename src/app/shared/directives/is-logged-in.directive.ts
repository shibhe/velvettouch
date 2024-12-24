import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from '../services';

@Directive({
  selector: '[olnIsLoggedIn]',
})
export class IsLoggedInDirective {
  isLoggedIn = false;
  constructor(
    private authService: AuthService,
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {
    this.authService.isLoggedIn.subscribe((value: any) => {
      this.isLoggedIn = value;
    });
  }

  @Input() set appIsLoggedIn(condition: boolean) {
    console.log('condition', condition);
    if (this.isLoggedIn === condition)
      this.viewContainer.createEmbeddedView(this.templateRef);
    else this.viewContainer.clear();
  }
}
