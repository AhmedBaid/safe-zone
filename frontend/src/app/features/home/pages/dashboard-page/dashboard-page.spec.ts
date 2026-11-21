import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { DashboardPage } from './dashboard-page';
import { ProductService } from '../../../../core/services/product-service/product.service';
import { ToastService } from '../../../../core/services/toast-service/toast.service';
import { Filevalidator } from '../../../../core/utils/getRealMimeType';

describe('DashboardPage', () => {
  let component: DashboardPage;
  let fixture: ComponentFixture<DashboardPage>;
  let productService: any;
  let toast: { show: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    productService = {
      products: signal<any[]>([]),
      allProducts: signal<any[]>([]),
      getMyProducts: vi.fn().mockReturnValue(of({ content: [], page: { totalPages: 1 } })),
      updateProduct: vi.fn().mockReturnValue(of({ id: 'p-1', name: 'Updated' })),
      deleteProduct: vi.fn().mockReturnValue(of(void 0)),
      deleteImage: vi.fn().mockReturnValue(of(void 0)),
      uploadImages: vi.fn().mockReturnValue(of([])),
    };
    toast = { show: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: ToastService, useValue: toast },
        { provide: Filevalidator, useValue: { validateRealMimeType: vi.fn().mockResolvedValue('image/jpeg') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('fetches products and updates pagination state', () => {
    component.fetchProducts();

    expect(productService.getMyProducts).toHaveBeenCalledWith(0, 20);
    expect(component.pageMetadata).toEqual({ totalPages: 1 });
  });

  it('handles fetch errors', () => {
    productService.getMyProducts.mockReturnValue(throwError(() => ({ error: { message: 'down' } })));
    component.isLoading = false;
    component.hasMoreData = true;

    component.fetchProducts();

    expect(toast.show).toHaveBeenCalledWith('down', 'error', 3500);
  });

  it('cycles and edits product media', () => {
    const product: any = { id: 'p-1', name: 'A', imageUrls: ['a.jpg', 'b.jpg'], currentMediaIndex: 0 };

    component.nextMedia(product);
    expect(product.currentMediaIndex).toBe(1);
    component.prevMedia(product);
    expect(product.currentMediaIndex).toBe(0);
    component.openProductMenu(product);
    expect(product.isMenuOpen).toBe(true);
    component.editProduct(product);
    expect(component.editingProduct()).toBe(product);
  });

  it('deletes a product', () => {
    const product: any = { id: 'p-1', isMenuOpen: true };

    component.deleteProduct(product);
    component.executeDelete();

    expect(productService.deleteProduct).toHaveBeenCalledWith('p-1');
  });

  it('cancels edit and delete state', () => {
    component.cancelEdit();
    component.cancelDelete();

    expect(component.editingProduct()).toBeNull();
    expect(component.deletingProduct()).toBeNull();
  });
});
