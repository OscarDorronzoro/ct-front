import { SatelliteDish } from 'lucide-react';
import { EntityRow } from '@/shared/ui/list';
import { Badge } from '@/shared/ui/badge';
import { boardLabel } from '@/shared/config';
import { collarLabel, firmwareLabel } from '../model/collar';

// editable: opens the form; onDelete: only when the user can delete
export default function CollarRow({ collar, editable = true, onDelete }) {
  return (
    <EntityRow
      avatar={<SatelliteDish size={22} />}
      title={collarLabel(collar)}
      meta={[collar.description]}
      tags={(
        <>
          <Badge tone="neutral">{`Placa ${boardLabel(collar.boardVersion)}`}</Badge>
          <Badge tone={collar.firmwareVersion ? 'primary' : 'neutral'}>
            {firmwareLabel(collar) ?? 'Firmware desconocido'}
          </Badge>
        </>
      )}
      to={editable ? `/settings/collars/${collar.id}` : undefined}
      entityLabel="collar"
      onDelete={onDelete && (() => onDelete(collar))}
    />
  );
}
