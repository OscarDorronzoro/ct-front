import { z } from 'zod';

export const CollarSchema = z.object({
  id: z.number(),
  // Number the collar transmits (1-255)
  code: z.number(),
  mac: z.string().nullable(),
  // Reported by the collar when it boots. The version comes from the uploaded firmware of that
  // code: null while it isn't uploaded
  firmwareCode: z.number().nullable().optional(),
  // Reported on boot; null: not reported yet (prototype)
  boardVersion: z.number().nullable().optional(),
  firmwareVersion: z.string().nullable(),
  // Configuration of the collar (thresholds, intervals...): see the backend collarParams
  params: z.record(z.string(), z.unknown()).nullable(),
  description: z.string().nullable(),
});

export type Collar = z.infer<typeof CollarSchema>;

export interface CollarInput {
  code?: number | string;
  mac?: string;
  firmwareVersion?: string;
  description?: string;
}

export function collarLabel(collar: { id: number; code?: number | null }) {
  return `Collar ${collar.code ?? collar.id}`;
}

// What is known of the firmware of a collar: its version, or only the code it reported (that
// firmware isn't uploaded yet), or nothing
export function firmwareLabel(collar: { firmwareCode?: number | null; firmwareVersion?: string | null }) {
  if (collar.firmwareVersion) {
    return `Firmware ${collar.firmwareVersion}`;
  }

  if (collar.firmwareCode) {
    return `Firmware código ${collar.firmwareCode} (sin cargar)`;
  }

  return null;
}
