import { useRef } from 'react';
import { Cpu, Upload, FileX } from 'lucide-react';
import { EntityRow } from '@/shared/ui/list';
import { Badge } from '@/shared/ui/badge';
import { IconButton } from '@/shared/ui/button';
import { formatDay } from '@/shared/lib/date';
import { boardLabel } from '@/shared/config';
import { firmwareLabel, firmwareSizeLabel, hasBinary } from '../model/firmware';

// latest: the one of its board sent when an update doesn't name a version.
// onUploadBinary(firmware, file) / onRemoveBinary(firmware): only when the user can manage them.
export default function FirmwareRow({
  firmware, latest = false, onDelete, onUploadBinary, onRemoveBinary,
}) {
  const fileInput = useRef(null);
  const withBinary = hasBinary(firmware);

  const handleFile = (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (file) {
      onUploadBinary(firmware, file);
    }
  };

  const actions = withBinary
    ? onRemoveBinary && (
      <IconButton icon={FileX} label="Quitar binario" onClick={() => onRemoveBinary(firmware)} />
    )
    : onUploadBinary && (
      <>
        <input ref={fileInput} type="file" accept=".bin" hidden onChange={handleFile} />
        <IconButton icon={Upload} label="Subir binario" onClick={() => fileInput.current.click()} />
      </>
    );

  return (
    <EntityRow
      avatar={<Cpu size={22} />}
      title={firmwareLabel(firmware)}
      meta={[
        `Código ${firmware.code}`,
        withBinary && firmwareSizeLabel(firmware),
        formatDay(firmware.createdAt),
        firmware.notes,
      ]}
      tags={(
        <>
          <Badge tone="neutral">{`Placa ${boardLabel(firmware.boardVersion)}`}</Badge>
          {!withBinary && <Badge tone="warning">Sin binario</Badge>}
          {latest && <Badge tone="primary">Último</Badge>}
        </>
      )}
      actions={actions}
      entityLabel="firmware"
      onDelete={onDelete && (() => onDelete(firmware))}
    />
  );
}
