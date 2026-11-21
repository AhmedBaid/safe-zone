import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ProfilePage } from './profile-page';
import { UserService } from '../../../../core/services/user-service/user.service';
import { MediaService } from '../../../../core/services/media-service/media.service';
import { ToastService } from '../../../../core/services/toast-service/toast.service';

describe('ProfilePage', () => {
  let component: ProfilePage;
  let fixture: ComponentFixture<ProfilePage>;

  beforeEach(async () => {
    const userService = {
      currentUser: signal<any>({ avatar: 'avatar.jpg' }),
    };
    const mediaService = {
      mediaItems: signal<any[]>([]),
      serveMediaLocaly: vi.fn().mockReturnValue('blob-preview'),
      removeFiles: vi.fn(),
      UploadMedia: vi.fn().mockReturnValue(of({ MediaId: 'new-avatar.jpg' })),
    };
    await TestBed.configureTestingModule({
      imports: [ProfilePage],
      providers: [
        { provide: UserService, useValue: userService },
        { provide: MediaService, useValue: mediaService },
        { provide: ToastService, useValue: { show: vi.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('returns avatar URL and default avatar', () => {
    expect(component.getAvatarUrl()).toBe('/api/media/images/avatar.jpg');
  });

  it('sets a local avatar preview', () => {
    const file = new File(['image'], 'avatar.png', { type: 'image/png' });
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });

    component.onUpdateAvatar({ target: input } as unknown as Event);

    expect(component.newAvatarUrl()).toBe('blob-preview');
  });

  it('deletes the new avatar', () => {
    component.onDeleteNewAvatar();

    expect(component.newAvatarUrl()).toBeNull();
  });
});
