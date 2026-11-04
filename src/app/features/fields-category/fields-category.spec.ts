import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { FieldCategoryService } from '../../core/services/field-category.service';
import { FieldsCategory } from './fields-category';
import { FieldCategoryDto } from '../../shared/models/field-category.model';
import { HttpResponse } from '@angular/common/http';

describe('FieldsCategory', () => {
  let component: FieldsCategory;
  let fixture: ComponentFixture<FieldsCategory>;
  let fieldCategoryService: {
    listCategoriesByIdField: ReturnType<typeof vi.fn>;
    listFieldsByIdCategory: ReturnType<typeof vi.fn>;
    changeFieldCategoryStatus: ReturnType<typeof vi.fn>;
  };
  let dialog: { open: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    fieldCategoryService = {
      listCategoriesByIdField: vi.fn().mockReturnValue(of([])),
      listFieldsByIdCategory: vi.fn().mockReturnValue(of([])),
      changeFieldCategoryStatus: vi.fn().mockReturnValue(
        of(new HttpResponse({ status: 200, body: { code: 1, message: 'Success', fieldsOverSlap: [] } }))
      ),
    };
    dialog = {
      open: vi.fn().mockReturnValue({ afterClosed: () => of(false) }),
    };

    await TestBed.configureTestingModule({
      imports: [FieldsCategory],
      providers: [
        { provide: FieldCategoryService, useValue: fieldCategoryService },
        { provide: MatDialog, useValue: dialog },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FieldsCategory);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load categories when a field id is provided', () => {
    fixture.componentRef.setInput('idField', 12);
    fixture.detectChanges();

    expect(fieldCategoryService.listCategoriesByIdField).toHaveBeenCalledWith(12);
  });

  it('should load fields using the category endpoint when a category id is provided', () => {
    fixture.componentRef.setInput('idCategory', 56);
    fixture.detectChanges();

    expect(fieldCategoryService.listFieldsByIdCategory).toHaveBeenCalledWith(56);
    expect(fieldCategoryService.listCategoriesByIdField).not.toHaveBeenCalled();
  });

  it('should open the field-category dialog with the selected field and category ids', () => {
    fixture.componentRef.setInput('idField', 12);

    component.openFieldCategoryForm(34);

    expect(dialog.open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ data: { idField: 12, idFieldCategory: 34 } })
    );
  });

  it('should pass the selected category to the field-category dialog', () => {
    fixture.componentRef.setInput('idCategory', 56);

    component.openFieldCategoryForm();

    expect(dialog.open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ data: { idField: 0, idCategory: 56, idFieldCategory: null } })
    );
  });

  it('should not change status when confirmation is declined', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const fieldCategory = { idFieldCategory: 34, isActive: true } as FieldCategoryDto;

    component.changeFieldCategoryStatus(fieldCategory);

    expect(fieldCategoryService.changeFieldCategoryStatus).not.toHaveBeenCalled();
  });

  it('should inactivate an active schedule and reload the list on code 1', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fixture.componentRef.setInput('idField', 12);
    fieldCategoryService.listCategoriesByIdField.mockClear();
    const fieldCategory = { idFieldCategory: 34, isActive: true } as FieldCategoryDto;

    component.changeFieldCategoryStatus(fieldCategory);

    expect(fieldCategoryService.changeFieldCategoryStatus).toHaveBeenCalledWith(34, false);
    expect(fieldCategoryService.listCategoriesByIdField).toHaveBeenCalledWith(12);
    expect(window.confirm).toHaveBeenCalled();
  });

  it('should activate an inactive schedule', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fieldCategory = { idFieldCategory: 34, isActive: false } as FieldCategoryDto;

    component.changeFieldCategoryStatus(fieldCategory);

    expect(fieldCategoryService.changeFieldCategoryStatus).toHaveBeenCalledWith(34, true);
  });

  it('should show the API message and not reload when code is not 1', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fieldCategoryService.changeFieldCategoryStatus.mockReturnValue(
      of(new HttpResponse({ status: 200, body: { code: 0, message: 'Schedule conflict', fieldsOverSlap: [] } }))
    );
    const fieldCategory = { idFieldCategory: 34, isActive: true } as FieldCategoryDto;

    component.changeFieldCategoryStatus(fieldCategory);

    expect(component.statusErrorMsg).toBe('Schedule conflict');
    expect(fieldCategoryService.listCategoriesByIdField).not.toHaveBeenCalled();
  });
});
