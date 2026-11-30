import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'oln-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnInit, OnChanges {
  @Input() pages = 1;
  @Input() currentPage = 1;
  @Input() totalCount: number | null = null;
  @Input() pageSize = 12;
  @Output() selectPageControl = new EventEmitter<number>();

  visiblePages: (number | '...')[] = [];

  get totalPages(): number {
    return Math.max(1, Number(this.pages) || 1);
  }

  get activePage(): number {
    return Math.min(this.totalPages, Math.max(1, Number(this.currentPage) || 1));
  }

  get startItem(): number {
    if (!this.totalCount) return 0;
    return (this.activePage - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    if (!this.totalCount) return 0;
    return Math.min(this.totalCount, this.activePage * this.pageSize);
  }

  ngOnInit(): void {
    this.buildVisiblePages();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    this.buildVisiblePages();
  }

  private buildVisiblePages(): void {
    const total = this.totalPages;
    const current = this.activePage;
    const result: (number | '...')[] = [];

    if (total <= 7) {
      for (let i = 1; i <= total; i++) result.push(i);
      this.visiblePages = result;
      return;
    }

    result.push(1);
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) result.push('...');
    for (let i = start; i <= end; i++) result.push(i);
    if (end < total - 1) result.push('...');
    result.push(total);

    this.visiblePages = result;
  }

  select(page: number | '...'): void {
    if (page === '...' || page === this.activePage || page < 1 || page > this.totalPages) {
      return;
    }
    this.scrollToTop();
    this.selectPageControl.emit(page);
  }

  selectPrevious(): void {
    if (this.activePage > 1) {
      this.select(this.activePage - 1);
    }
  }

  selectNext(): void {
    if (this.activePage < this.totalPages) {
      this.select(this.activePage + 1);
    }
  }

  scrollToTop(): void {
    if (typeof window !== 'undefined' && typeof window.scroll === 'function') {
      window.scroll({ top: 0, behavior: 'smooth' });
    }
  }
}
