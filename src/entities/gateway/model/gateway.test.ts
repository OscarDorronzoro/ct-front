import { describe, it, expect } from 'vitest';
import { gatewayLabel, isRevoked } from './gateway';

describe('gateway', () => {
  it('is named by its description, or by its id without one', () => {
    expect(gatewayLabel({ id: 2, description: 'Galpón' })).toBe('Galpón');
    expect(gatewayLabel({ id: 2, description: null })).toBe('Gateway 2');
  });

  it('is revoked when it has a date of revocation', () => {
    expect(isRevoked({ revokedAt: null })).toBe(false);
    expect(isRevoked({ revokedAt: '2026-12-10T12:00:00.000Z' })).toBe(true);
  });
});
