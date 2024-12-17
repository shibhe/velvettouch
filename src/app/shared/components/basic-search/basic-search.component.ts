import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

@Component({
  selector: 'oln-basic-search',
  templateUrl: './basic-search.component.html',
  styleUrls: ['./basic-search.component.scss'],
})
export class BasicSearchComponent implements OnInit {
  form: FormGroup;
  @Input() value = '';
  @Input() placeholder = 'Search';
  @Output() searchTermEmitter = new EventEmitter();

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      globalName: new FormControl(this.value),
    });
  }

  ngOnInit(): void {
    this.form.valueChanges
      .pipe(
        debounceTime(1000),
        distinctUntilChanged(),
        map((value) => value.globalName)
      )
      .subscribe((value) => {
        this.searchTermEmitter.emit(value);
      });
  }
}
