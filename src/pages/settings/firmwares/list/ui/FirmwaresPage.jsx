import { useState } from 'react';
import { Cpu } from 'lucide-react';
import { EntityListPage } from '@/shared/ui/entity-list-page';
import { ActionError } from '@/shared/ui/alert';
import { ConfirmDialog } from '@/shared/ui/dialog';
import { useEntityList } from '@/shared/lib/list';
import { logger } from '@/shared/lib/logger';
import { boardLabel } from '@/shared/config';
import {
  FirmwareRow, firmwareLabel, getAllFirmwares, deleteFirmware, uploadFirmwareBinary,
  removeFirmwareBinary, latestByBoard, FIRMWARE_MAX_SIZE,
} from '@/entities/firmware-version';

const removeFirmware = (firmware) => deleteFirmware(firmware.id);
const searchFields = (firmware) => [
  firmware.version, firmware.code, firmware.notes, boardLabel(firmware.boardVersion),
];
const toSearchResult = (firmware) => ({
  type: 'firmware',
  id: firmware.id,
  label: firmwareLabel(firmware),
  description: firmware.notes,
});

export default function FirmwaresPage() {
  const list = useEntityList({ load: getAllFirmwares, remove: removeFirmware });
  const [binaryError, setBinaryError] = useState(null);
  const [binaryToRemove, setBinaryToRemove] = useState(null);

  const latest = latestByBoard(list.items);

  const changeBinary = async (action) => {
    setBinaryError(null);

    try {
      await action();
      await list.reload();
    } catch (err) {
      logger.error('Error changing a firmware binary', err);
      setBinaryError(err);
    }
  };

  const uploadBinary = (firmware, file) => {
    if (file.size > FIRMWARE_MAX_SIZE) {
      setBinaryError(new Error('El archivo supera los 4 MB.'));
      return;
    }
    changeBinary(() => uploadFirmwareBinary(firmware.id, file));
  };

  const confirmRemoveBinary = () => {
    const firmware = binaryToRemove;
    setBinaryToRemove(null);
    changeBinary(() => removeFirmwareBinary(firmware.id));
  };

  return (
    <>
      <ActionError error={binaryError} onClose={() => setBinaryError(null)} />

      <EntityListPage
        title="Firmware"
        addLabel="Agregar firmware"
        newPath="/settings/firmwares/new"
        list={list}
        search={{
          placeholder: 'Buscar firmware...',
          fields: searchFields,
          toResult: toSearchResult,
        }}
        labels={{
          error: 'No se pudieron cargar los firmwares.',
          empty: 'No hay firmwares',
          emptyMessage: 'Agregue un firmware para documentar sus versiones y actualizar los collares.',
        }}
        emptyIcon={Cpu}
        renderItem={(firmware) => (
          <FirmwareRow
            key={firmware.id}
            firmware={firmware}
            latest={latest.has(firmware.id)}
            onDelete={list.requestDelete}
            onUploadBinary={uploadBinary}
            onRemoveBinary={setBinaryToRemove}
          />
        )}
        deleteDialog={{
          title: 'Eliminar firmware',
          message: (firmware) => `¿Está seguro de eliminar el ${firmwareLabel(firmware).toLowerCase()}? `
            + 'Su código y su versión no podrán volver a usarse.',
        }}
      />

      <ConfirmDialog
        open={Boolean(binaryToRemove)}
        title="Quitar binario"
        message={binaryToRemove
          && `El ${firmwareLabel(binaryToRemove).toLowerCase()} queda documentado, pero no se podrá instalar hasta volver a subir su binario.`}
        confirmLabel="Quitar binario"
        danger
        onConfirm={confirmRemoveBinary}
        onCancel={() => setBinaryToRemove(null)}
      />
    </>
  );
}
