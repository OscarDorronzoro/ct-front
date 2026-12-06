import { z } from 'zod';
import { boardLabel, otaResultState } from '@/shared/config';

// Event of a collar (backend: events), with the name of its type
export const CollarEventSchema = z.object({
  id: z.number(),
  type: z.string(),
  cowId: z.number().nullable(),
  occurredAt: z.string(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
});

export type CollarEvent = z.infer<typeof CollarEventSchema>;

// Problems of the Diag of firmware 4: bit n of `problems` (backend: DIAG_PROBLEMS)
export const DIAG_PROBLEMS = [
  'GPS sin datos',
  'GPS con datos inválidos',
  'GPS sin posición en la ventana',
  'Hora del GPS rechazada',
  'Radio reconfigurada',
  'Configuración perdida',
];

const problemLabel = (bit: number) => DIAG_PROBLEMS[bit] ?? `Problema ${bit}`;

// Problems of a firmware 4 Diag, in words. The count is the one of the lowest problem.
export function diagProblems(metadata: Record<string, unknown>) {
  const problems = Number(metadata.problems ?? 0);
  const count = Number(metadata.problemCount ?? 0);

  return Array.from({ length: 16 }, (_, bit) => bit)
    .filter((bit) => Math.floor(problems / 2 ** bit) % 2 === 1)
    .map((bit) => (bit === metadata.problemDetail && count > 1
      ? `${problemLabel(bit)} (${count} veces)`
      : problemLabel(bit)));
}

export interface EventDescription {
  title: string;
  detail?: string | null;
  // A badge next to the title
  badge?: { label: string; tone: string } | null;
}

function describeDiag(metadata: Record<string, unknown>): EventDescription {
  // Firmware 3: the state of the GPS link
  if (metadata.problems === undefined) {
    return {
      title: 'Diagnóstico',
      detail: metadata.gpsLink ? 'Falla del enlace con el GPS' : 'GPS funcionando',
    };
  }

  const problems = diagProblems(metadata);
  // An alert: sent right away because of a problem, or a summary with problems
  const alert = metadata.diagReason === 'fault' || problems.length > 0;

  return {
    title: 'Diagnóstico',
    detail: problems.length > 0 ? problems.join(' · ') : 'Sin problemas',
    badge: alert ? { label: 'Aviso', tone: 'warning' } : { label: 'Resumen', tone: 'neutral' },
  };
}

// What an event of the collar means, in words
export function describeEvent({ type, metadata }: Pick<CollarEvent, 'type' | 'metadata'>): EventDescription {
  const data = metadata ?? {};

  switch (type) {
    case 'boot':
      return {
        title: 'Encendido',
        detail: [
          data.fw && `Firmware código ${String(data.fw)}`,
          data.boardVersion && `Placa ${boardLabel(Number(data.boardVersion))}`,
        ].filter(Boolean).join(' · ') || null,
      };
    case 'diag':
      return describeDiag(data);
    case 'gpsFailure':
      return { title: 'Falla del GPS', badge: { label: 'Aviso', tone: 'warning' } };
    case 'radioRecovered':
      return { title: 'Radio reconfigurada', badge: { label: 'Aviso', tone: 'warning' } };
    case 'configLost':
      return {
        title: 'Configuración perdida',
        detail: 'Volvió a los valores de fábrica: revise sus parámetros y reenvíelos desde Comandos.',
        badge: { label: 'Aviso', tone: 'danger' },
      };
    case 'extMessage':
      return {
        title: 'Mensaje extendido',
        detail: [`Subtipo ${String(data.extType)}`, data.extData && String(data.extData)]
          .filter(Boolean).join(' · '),
      };
    case 'sleep':
      return { title: 'Se durmió', detail: data.sleepMin ? `Por ${String(data.sleepMin)} min` : null };
    case 'wake':
      return { title: 'Se despertó' };
    case 'join':
      return { title: 'Se unió a la red', detail: data.code ? `Código ${String(data.code)}` : null };
    case 'firmwareChanged':
      return {
        title: 'Firmware actualizado',
        detail: data.version ? `Versión ${String(data.version)}` : `Código ${String(data.to)}`,
      };
    case 'otaResult': {
      const state = otaResultState(typeof data.otaResult === 'number' ? data.otaResult : null);
      return { title: 'Actualización de firmware', badge: state };
    }
    case 'batteryLow':
      return { title: 'Batería baja', badge: { label: 'Aviso', tone: 'warning' } };
    case 'batteryCritical':
      return { title: 'Batería crítica', badge: { label: 'Aviso', tone: 'danger' } };
    case 'batteryRecovered':
      return { title: 'Batería recuperada' };
    case 'fieldExit':
      return { title: 'La vaca salió del campo', badge: { label: 'Aviso', tone: 'danger' } };
    case 'fieldReturn':
      return { title: 'La vaca volvió al campo' };
    case 'exclusionEnter':
      return { title: 'La vaca entró en una zona de exclusión', badge: { label: 'Aviso', tone: 'danger' } };
    case 'exclusionExit':
      return { title: 'La vaca salió de una zona de exclusión' };
    default:
      return { title: type };
  }
}
