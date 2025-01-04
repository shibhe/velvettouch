import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { eyesColor, genderList, hairColors } from '../../model';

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
  eyesColor = eyesColor;
  hairColors = hairColors;
  isAdvancedSearch = false;
  genderList = genderList;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      globalName: new FormControl(this.value),
      eye: new FormControl(''),
      hair: new FormControl(''),
      area: new FormControl(''),
      gender: new FormControl(''),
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
        this.searchTermEmitter.emit({ text: value });
      });
  }

  toggleFilters() {
    this.isAdvancedSearch = !this.isAdvancedSearch;
  }

  search() {
    this.searchTermEmitter.emit({
      text: '',
      province: '',
      city: '',
      hair: '',
      eyes: '',
    });
  }
}
