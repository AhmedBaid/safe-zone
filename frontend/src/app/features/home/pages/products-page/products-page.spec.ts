import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ProductsPage } from './products-page';
import { ProductService } from '../../../../core/services/product-service/product.service';
import { ToastService } from '../../../../core/services/toast-service/toast.service';

describe('ProductsPage', () => {
  let component: ProductsPage;
  let fixture: ComponentFixture<ProductsPage>;
  let productService: any;
  let toast: { show: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    productService = {
      allProducts: signal<any[]>([]),
      getProducts: vi.fn().mockReturnValue(of({ content: [], page: { totalPages: 1 } })),
    };
    toast = { show: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [ProductsPage],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('fetches public products', () => {
    component.fetchProducts();

    expect(productService.getProducts).toHaveBeenCalledWith(0, 20);
  });

  it('handles fetch errors', () => {
    productService.getProducts.mockReturnValue(throwError(() => ({ error: { message: 'down' } })));
    component.isLoading = false;
    component.hasMoreData = true;

    component.fetchProducts();

    expect(toast.show).toHaveBeenCalledWith('down', 'error', 3500);
  });

  it('cycles media indexes', () => {
    const product: any = { imageUrls: ['a.jpg', 'b.jpg'], currentMediaIndex: 0 };

    component.nextMedia(product);
    expect(product.currentMediaIndex).toBe(1);
    component.prevMedia(product);
    expect(product.currentMediaIndex).toBe(0);
  });
});
