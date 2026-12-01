import { describe, it, expect } from 'vitest';
import {
  firmwareLabel, firmwareSizeLabel, latestByBoard, installableVersions,
} from './firmware';

const firmware = (id: number, code: number, version: string, boardVersion: number, size: number | null = 100) => ({
  id, code, version, boardVersion, size,
});

describe('firmware', () => {
  it('shows its version and its size, or that it has no binary', () => {
    expect(firmwareLabel({ version: '1.2.0' })).toBe('Firmware 1.2.0');
    expect(firmwareSizeLabel({ size: 1310720 })).toBe('1,25 MB');
    expect(firmwareSizeLabel({ size: null })).toBe('Sin binario');
  });

  it('knows the latest of each board that can be installed', () => {
    const firmwares = [
      firmware(1, 3, '1.0.0', 1),
      firmware(2, 5, '1.1.0', 1),
      firmware(3, 4, '2.0.0', 2),
      // Newer, but without its binary
      firmware(4, 6, '2.1.0', 2, null),
    ];

    expect([...latestByBoard(firmwares)].sort()).toEqual([2, 3]);
  });

  it('offers only the versions every board has with its binary', () => {
    const firmwares = [
      firmware(1, 5, '1.6.0', 1),
      firmware(2, 6, '1.6.0', 2),
      firmware(3, 7, '1.7.0', 1),
      firmware(4, 8, '1.7.0', 2, null),
    ];

    expect(installableVersions(firmwares, [1])).toEqual(['1.6.0', '1.7.0']);
    expect(installableVersions(firmwares, [1, 2])).toEqual(['1.6.0']);
  });
});
