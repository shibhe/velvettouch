import { Component, Input } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'oln-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrls: ['./checkbox.component.scss'],
})
export class CheckboxComponent {
  form: FormGroup;
  @Input() label = '';

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      globalName: new FormControl('', [Validators.required])
    })
  }


}
 