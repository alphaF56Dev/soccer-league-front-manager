import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FieldCategoryService } from '../../core/services/field-category.service';
import { FieldCategoryDto } from '../../shared/models/field-category.model';
import { MatDialog } from '@angular/material/dialog';
import { FieldCategoryCe } from './field-category-ce/field-category-ce';

@Component({
  selector: 'app-fields-category',
  imports: [CommonModule],
  templateUrl: './fields-category.html',
  styleUrl: './fields-category.css',
})
export class FieldsCategory implements OnChanges {
  @Input() idField = 0;
  @Input() idCategory = 0;

  fieldCategories: FieldCategoryDto[] = [];
  errorMsg = '';
  statusErrorMsg = '';
  isLoading = false;
  updatingFieldCategoryIds = new Set<number>();

  constructor(
    private fieldCategorySrv: FieldCategoryService,
    private dialog: MatDialog,
    private cd: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (
      (changes['idField'] || changes['idCategory']) &&
      (this.idCategory > 0 || this.idField > 0)
    ) {
      this.getFieldCategories();
    }
  }

  private getFieldCategories(): void {
    this.isLoading = true;
    this.errorMsg = '';
    const categories$ =
      this.idCategory > 0
        ? this.fieldCategorySrv.listFieldsByIdCategory(this.idCategory)
        : this.fieldCategorySrv.listCategoriesByIdField(this.idField);
    categories$.subscribe({
      next: (res) => {
        this.fieldCategories = res;
        this.isLoading = false;
        this.cd.markForCheck();
      },
      error: () => {
        this.fieldCategories = [];
        this.isLoading = false;
        this.errorMsg = 'Unable to load field categories. Please contact your support.';
        this.cd.markForCheck();
      },
    });
  }

  openFieldCategoryForm(idFieldCategory?: number): void {
    const dialogRef = this.dialog.open(FieldCategoryCe, {
      width: '720px',
      maxWidth: '95vw',
      data: {
        idField: this.idField,
        idCategory: this.idCategory || null,
        idFieldCategory: idFieldCategory ?? null,
      },
    });

    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.getFieldCategories();
      }
    });
  }

  changeFieldCategoryStatus(fieldCategory: FieldCategoryDto): void {
    const newStatus = !fieldCategory.isActive;
    const action = newStatus ? 'activate' : 'inactivate';
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this field schedule?`
    );
    if (!confirmed) {
      return;
    }

    this.statusErrorMsg = '';
    this.updatingFieldCategoryIds.add(fieldCategory.idFieldCategory);
    this.fieldCategorySrv
      .changeFieldCategoryStatus(fieldCategory.idFieldCategory, newStatus)
      .subscribe({
        next: (response) => {
          this.updatingFieldCategoryIds.delete(fieldCategory.idFieldCategory);
          if (response.status !== 200 || response.body?.code !== 1) {
            this.statusErrorMsg =
              response.body?.message || 'Unable to update the field schedule status.';
            this.cd.markForCheck();
            return;
          }

          this.getFieldCategories();
        },
        error: (error: unknown) => {
          this.updatingFieldCategoryIds.delete(fieldCategory.idFieldCategory);
          this.statusErrorMsg = this.getStatusErrorMessage(error);
          this.cd.markForCheck();
        },
      });
  }

  private getStatusErrorMessage(error: unknown): string {
    if (
      error &&
      typeof error === 'object' &&
      'error' in error &&
      error.error &&
      typeof error.error === 'object' &&
      'message' in error.error &&
      typeof error.error.message === 'string'
    ) {
      return error.error.message;
    }

    return 'Unable to update the field schedule status. Please try again.';
  }
}
