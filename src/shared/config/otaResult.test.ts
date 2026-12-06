import { describe, it, expect } from 'vitest';
import { otaResultState } from './otaResult';

describe('otaResultState', () => {
  it('shows the result of the installation reported by the collar', () => {
    expect(otaResultState(null)).toBeNull();
    expect(otaResultState(8)).toEqual({ label: 'Instalado y validado', tone: 'success' });
    expect(otaResultState(5)).toEqual({ label: 'Descarga fallida, reintentará', tone: 'warning' });
    expect(otaResultState(9)).toEqual({ label: 'Binario de otra placa', tone: 'danger' });
    // A code of a newer firmware
    expect(otaResultState(12)).toEqual({ label: 'Instalación: resultado 12', tone: 'neutral' });
  });
});
