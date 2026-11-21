import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Filevalidator } from './getRealMimeType';

describe('Filevalidator', () => {
  it('detects common image signatures', async () => {
    const validator = TestBed.configureTestingModule({}).inject(Filevalidator);

    await expect(validator.validateRealMimeType(
      new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'photo.jpg'))
    ).resolves.toBe('image/jpeg');

    await expect(validator.validateRealMimeType(
      new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'photo.png'))
    ).resolves.toBe('image/png');

    await expect(validator.validateRealMimeType(
      new File([new Uint8Array([0x00, 0x01, 0x02])], 'unknown.bin'))
    ).resolves.toBe('unknown');
  });
});
