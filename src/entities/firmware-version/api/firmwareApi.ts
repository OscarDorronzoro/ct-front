import { z } from 'zod';
import { apiClient } from '@/shared/api';
import { FirmwareSchema, type FirmwareInput } from '../model/firmware';

const endpoint = '/firmwares';

export function getAllFirmwares() {
  return apiClient(endpoint, { schema: z.array(FirmwareSchema) });
}

export async function createFirmware({
  file, code, version, boardVersion, notes,
}: FirmwareInput) {
  const formData = new FormData();
  if (file) {
    formData.append('file', file);
  }
  formData.append('code', String(code));
  formData.append('version', version);
  formData.append('boardVersion', String(boardVersion));

  if (notes) {
    formData.append('notes', notes);
  }

  await apiClient(endpoint, { method: 'POST', body: formData });
}

// The binary of a firmware that was only documented
export async function uploadFirmwareBinary(firmwareId: number, file: File) {
  const formData = new FormData();
  formData.append('file', file);

  await apiClient(`${endpoint}/${firmwareId}/file`, { method: 'PUT', body: formData });
}

// Keeps the firmware documented, without its binary
export async function removeFirmwareBinary(firmwareId: number) {
  await apiClient(`${endpoint}/${firmwareId}/file`, { method: 'DELETE' });
}

export async function deleteFirmware(firmwareId: number) {
  await apiClient(`${endpoint}/${firmwareId}`, { method: 'DELETE' });
}
