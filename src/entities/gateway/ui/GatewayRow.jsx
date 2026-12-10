import { RadioTower } from 'lucide-react';
import { EntityRow } from '@/shared/ui/list';
import { Badge } from '@/shared/ui/badge';
import { formatDateTime } from '@/shared/lib/date';
import { gatewayLabel, isRevoked } from '../model/gateway';

export default function GatewayRow({ gateway }) {
  return (
    <EntityRow
      avatar={<RadioTower size={22} />}
      title={gatewayLabel(gateway)}
      meta={[
        `ID ${gateway.id}`,
        gateway.queueFreeAt && `Última actividad ${formatDateTime(gateway.queueFreeAt)}`,
        gateway.queueFree !== null && `Cola libre ${gateway.queueFree}`,
      ]}
      tags={(
        <>
          {gateway.supportsOta && <Badge tone="primary">OTA</Badge>}
          {isRevoked(gateway) && <Badge tone="danger">Revocado</Badge>}
        </>
      )}
      to={`/settings/gateways/${gateway.id}`}
      entityLabel="gateway"
    />
  );
}
