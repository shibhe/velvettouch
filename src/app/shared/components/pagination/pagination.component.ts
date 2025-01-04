import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'oln-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent {
  @Input() pages: any;
  @Input() currentPage: any;
  @Output() selectPageControl = new EventEmitter<any>();
  readonly initialCount: number = 10;
  pageCount: any;
  numberOfTotalPages = 1;
  minPageCount: any;
  maxPageCount = 0;
  range: number[] = [];

  constructor() {
    this.scrollToTop();
  }

  ngOnInit() {
    //set page count i.e number of pages to be displayed
    console.log('pages', this.pages)
    if (this.pages < this.initialCount) {
      this.pageCount = this.pages;
    } else {
      this.pageCount = this.initialCount;
    }
    //we create a list of range depending upon currentPage that
    this.maxPageCount = this.pageCount;
    this.numberOfTotalPages = this.pages;
    if (this.currentPage > this.maxPageCount) {
      this.minPageCount = this.currentPage;
      this.minPageCount =
        this.minPageCount - (this.minPageCount % this.pageCount);
      this.setMaxCount();
    }
    this.setRange(this.minPageCount, this.maxPageCount);
  }

  scrollToTop() {
    window.scroll({
      top: 0,
      behavior: 'smooth',
    });
  }

  select(pageIndex: any) {
    this.selectPageControl.emit(pageIndex);
  }

  selectPrevious() {
    this.selectPageControl.emit(this.currentPage - 1);
  }

  selectNext() {
    this.selectPageControl.emit(this.currentPage + 1);
  }

  pushPageForward() {
    //gets the next pagination list
    if (this.numberOfTotalPages > this.maxPageCount) {
      this.minPageCount = this.maxPageCount;
      this.setMaxCount();
      this.setRange(this.minPageCount, this.maxPageCount);
      this.currentPage = this.minPageCount;
      this.selectPageControl.emit(this.currentPage + 1);
    }
  }
  
  pushPageBackward() {
    //gets the previous pagination list
    let minimumLimit = 0;
    if (this.minPageCount >= this.pageCount) {
      this.maxPageCount = this.minPageCount;
      if (this.minPageCount - this.pageCount > minimumLimit) {
        this.minPageCount -= this.pageCount;
      } else {
        this.minPageCount = minimumLimit;
      }
    }
    this.setRange(this.minPageCount, this.maxPageCount);
    this.currentPage = this.minPageCount;
    this.selectPageControl.emit(this.currentPage + 1);
  }

  setMaxCount() {
    //Sets the max count for pagination
    this.maxPageCount = this.minPageCount + this.pageCount;
    if (this.maxPageCount > this.numberOfTotalPages) {
      this.maxPageCount = this.numberOfTotalPages;
    }
  }

  setRange(start: number, end: number): void {
    //Sets the range for pagination
    this.range = [];
    for (let index = start; index < end; index++) {
      this.range.push(index);
    }
  }
}
