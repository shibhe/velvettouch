import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { PaginationComponent } from './pagination.component';

describe('PaginationComponent', () => {
  let component: PaginationComponent;
  let fixture: ComponentFixture<PaginationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PaginationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should recompute sliding window with ellipsis on input changes and emit page selection', () => {
    spyOn(component, 'scrollToTop');
    const emitSpy = spyOn(component.selectPageControl, 'emit');

    component.pages = 12;
    component.currentPage = 6;
    component.totalCount = 144;
    component.pageSize = 12;
    component.ngOnChanges({
      pages: new SimpleChange(1, 12, false),
      currentPage: new SimpleChange(1, 6, false),
    });

    expect(component.visiblePages).toEqual([1, '...', 5, 6, 7, '...', 12]);
    expect(component.startItem).toBe(61);
    expect(component.endItem).toBe(72);

    component.selectNext();
    expect(emitSpy).toHaveBeenCalledWith(7);

    component.selectPrevious();
    expect(emitSpy).toHaveBeenCalledWith(5);
  });
});
