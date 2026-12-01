import { describe, it, expect } from 'vitest';
import { collarLabel, firmwareLabel } from './collar';

describe('collarLabel', () => {
  it('names a collar by its LoRa code, or its id before it has one', () => {
    expect(collarLabel({ id: 130, code: 12 })).toBe('Collar 12');
    expect(collarLabel({ id: 130, code: null })).toBe('Collar 130');
  });
});

describe('firmwareLabel', () => {
  it('gives the version, or the code reported on boot while its firmware is not uploaded', () => {
    expect(firmwareLabel({ firmwareCode: 7, firmwareVersion: '1.4.2' })).toBe('Firmware 1.4.2');
    expect(firmwareLabel({ firmwareCode: 7, firmwareVersion: null })).toBe('Firmware código 7 (sin cargar)');
    expect(firmwareLabel({ firmwareCode: null, firmwareVersion: null })).toBeNull();
  });
});
