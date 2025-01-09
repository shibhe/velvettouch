import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[olnIsActive]',
})
export class IsActiveDirective {
  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {}

  @Input() set olnIsActive(value: any) {
    console.log('value', value);
    if (value) this.viewContainer.clear();
    else this.viewContainer.createEmbeddedView(this.templateRef);
  }
}
