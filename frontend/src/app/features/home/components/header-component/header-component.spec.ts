import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header-component';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Router } from '@angular/router';
import { UserService } from '../../../../core/services/user-service/user.service';
import { ProductService } from '../../../../core/services/product-service/product.service';
import { ToastService } from '../../../../core/services/toast-service/toast.service';
import { ThemeService } from '../../../../core/services/theme-servicee/theme.service';
import { Filevalidator } from '../../../../core/utils/getRealMimeType';
import { provideRouter } from '@angular/router';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let userService: any;
  let productService: any;
  let toast: { show: ReturnType<typeof vi.fn> };
  let theme: { toggleTheme: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    userService = {
      currentUser: signal<any>({ avatar: 'avatar.jpg', role: 'SELLER' }),
      setlocalStorage: vi.fn(),
      SetCurrentUser: vi.fn(),
    };
    productService = {
      products: signal<any[]>([]),
      allProducts: signal<any[]>([]),
      createProduct: vi.fn().mockReturnValue(of({ id: 'p-1', name: 'Created' })),
      uploadImages: vi.fn().mockReturnValue(of([])),
      deleteProduct: vi.fn().mockReturnValue(of(void 0)),
    };
    toast = { show: vi.fn() };
    theme = { currentTheme: signal<'light' | 'dark'>('light'), toggleTheme: vi.fn() } as any;
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userService },
        { provide: ProductService, useValue: productService },
        { provide: ToastService, useValue: toast },
        { provide: ThemeService, useValue: theme },
        { provide: Filevalidator, useValue: { validateRealMimeType: vi.fn().mockResolvedValue('image/jpeg') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggles theme, menu, and create modal', () => {
    component.toggleTheme();
    component.toggleMenu();
    component.toggleCreateProduct();

    expect(theme.toggleTheme).toHaveBeenCalled();
    expect(component.isMenuOpen()).toBe(true);
    expect(component.ToggleCreatePostOpen()).toBe(true);
  });

  it('closes menu and create modal', () => {
    component.toggleMenu();
    component.toggleCreateProduct();
    component.closeMenu();
    component.closeCreateProductModal();

    expect(component.isMenuOpen()).toBe(false);
    expect(component.ToggleCreatePostOpen()).toBe(false);
  });

  it('returns avatar URL and route state', () => {
    expect(component.getAvatarUrl()).toBe('/api/media/images/avatar.jpg');

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'url', 'get').mockReturnValue('/profile');
    expect(component.isActive('/profile')).toBe(true);
  });

  it('logs out the current user', () => {
    component.logout();

    expect(userService.setlocalStorage).toHaveBeenCalledWith('token', null);
    expect(userService.SetCurrentUser).toHaveBeenCalledWith(null);
  });

  it('rejects invalid file counts', async () => {
    const files = Array.from({ length: 6 }, (_, i) =>
      new File(['image'], `image-${i}.png`, { type: 'image/png' }));

    await component.onFileSelected({ target: { files } } as unknown as Event);

    expect(toast.show).toHaveBeenCalled();
  });

  it('creates a product and updates local lists', () => {
    component.createProductForm.setValue({
      name: 'Phone', description: 'A phone', price: 500, quantity: 2,
    });

    component.onSubmit();

    expect(productService.createProduct).toHaveBeenCalled();
  });

  it('shows no error for invalid product form', () => {
    component.onSubmit();

    expect(productService.createProduct).not.toHaveBeenCalled();
  });
});
