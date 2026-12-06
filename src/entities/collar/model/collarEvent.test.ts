import { describe, it, expect } from 'vitest';
import { describeEvent, diagProblems } from './collarEvent';

const diag = (metadata: Record<string, unknown>) => describeEvent({ type: 'diag', metadata });

describe('diagProblems', () => {
  it('lists the problems of the bitmask, with the count of the lowest one', () => {
    // Bits 2 (no fix) and 4 (radio): the lowest happened 3 times
    expect(diagProblems({ problems: 20, problemDetail: 2, problemCount: 3 }))
      .toEqual(['GPS sin posición en la ventana (3 veces)', 'Radio reconfigurada']);
    expect(diagProblems({ problems: 0 })).toEqual([]);
  });
});

describe('describeEvent', () => {
  it('tells an alert from a summary in a firmware 4 Diag', () => {
    expect(diag({ problems: 0, diagReason: 'summary' })).toEqual({
      title: 'Diagnóstico', detail: 'Sin problemas', badge: { label: 'Resumen', tone: 'neutral' },
    });
    expect(diag({ problems: 1, problemDetail: 0, diagReason: 'fault' }))
      .toMatchObject({ detail: 'GPS sin datos', badge: { label: 'Aviso' } });
    // A summary with problems is an alert too
    expect(diag({ problems: 4, problemDetail: 2, diagReason: 'summary' }))
      .toMatchObject({ badge: { label: 'Aviso' } });
  });

  it('reads the GPS link of a firmware 3 Diag', () => {
    expect(diag({ gpsLink: 2 })).toEqual({ title: 'Diagnóstico', detail: 'Falla del enlace con el GPS' });
  });

  it('describes the other events of the collar', () => {
    expect(describeEvent({ type: 'boot', metadata: { fw: 4, boardVersion: 2 } }))
      .toMatchObject({ title: 'Encendido', detail: 'Firmware código 4 · Placa v10C' });
    expect(describeEvent({ type: 'extMessage', metadata: { extType: 1, extData: '0a0b0c' } }))
      .toMatchObject({ title: 'Mensaje extendido', detail: 'Subtipo 1 · 0a0b0c' });
    expect(describeEvent({ type: 'otaResult', metadata: { otaResult: 9 } }))
      .toMatchObject({ badge: { label: 'Binario de otra placa', tone: 'danger' } });
    expect(describeEvent({ type: 'configLost', metadata: null })).toMatchObject({ title: 'Configuración perdida' });
    expect(describeEvent({ type: 'somethingNew', metadata: null })).toEqual({ title: 'somethingNew' });
  });
});
