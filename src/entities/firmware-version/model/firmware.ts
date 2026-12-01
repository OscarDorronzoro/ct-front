import { z } from 'zod';
import { formatNumber } from '@/shared/lib/format';

export const FirmwareSchema = z.object({
  id: z.number(),
  // Number compiled in the firmware (1-255): the collar reports it, and the highest is the newest
  code: z.number(),
  version: z.string(),
  // Board it is built for (shared/config BOARD_VERSIONS). Code and version are unique per board
  boardVersion: z.number(),
  // null: only documented, without its binary (it can't be installed)
  size: z.number().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string(),
});

export type Firmware = z.infer<typeof FirmwareSchema>;

export interface FirmwareInput {
  // Optional: without it the firmware is only documented
  file?: File | null;
  code: number | string;
  version: string;
  boardVersion: number | string;
  notes?: string;
}

// Limit of the backend (firmwareUpload.middleware)
export const FIRMWARE_MAX_SIZE = 4 * 1024 * 1024;

export function firmwareLabel(firmware: { version: string }) {
  return `Firmware ${firmware.version}`;
}

export const hasBinary = (firmware: { size: number | null }) => firmware.size !== null;

// 1,25 MB, or that it has no binary
export function firmwareSizeLabel(firmware: { size: number | null }) {
  if (firmware.size === null) {
    return 'Sin binario';
  }
  return `${formatNumber(firmware.size / (1024 * 1024))} MB`;
}

// The newest firmware of each board that can be installed (what an update without a version sends)
export function latestByBoard<T extends { id: number; code: number; boardVersion: number; size: number | null }>(
  firmwares: T[],
) {
  const latest = new Map<number, T>();

  firmwares.filter(hasBinary).forEach((firmware) => {
    const current = latest.get(firmware.boardVersion);
    if (!current || firmware.code > current.code) {
      latest.set(firmware.boardVersion, firmware);
    }
  });

  return new Set([...latest.values()].map((f) => f.id));
}

// Versions that can be installed in every one of these boards (with their binary)
export function installableVersions(
  firmwares: { version: string; boardVersion: number; size: number | null }[],
  boards: number[],
) {
  const versions = [...new Set(firmwares.filter(hasBinary).map((f) => f.version))];

  return versions.filter((version) => boards.every((board) => firmwares.some((f) => (
    f.version === version && f.boardVersion === board && hasBinary(f)
  ))));
}
