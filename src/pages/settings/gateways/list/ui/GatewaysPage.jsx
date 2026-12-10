import { useNavigate } from 'react-router';
import { RadioTower } from 'lucide-react';
import { EntityListPage } from '@/shared/ui/entity-list-page';
import { useEntityList } from '@/shared/lib/list';
import { GatewayRow, gatewayLabel, getAllGateways } from '@/entities/gateway';

const searchFields = (gateway) => [gateway.id, gateway.description];
const toSearchResult = (gateway) => ({
  type: 'gateway',
  id: gateway.id,
  label: gatewayLabel(gateway),
  description: null,
});

export default function GatewaysPage() {
  const navigate = useNavigate();
  const list = useEntityList({ load: getAllGateways });

  return (
    <EntityListPage
      title="Gateways"
      addLabel="Agregar gateway"
      newPath="/settings/gateways/new"
      list={list}
      search={{
        placeholder: 'Buscar gateway...',
        fields: searchFields,
        toResult: toSearchResult,
        onSelect: (result) => navigate(`/settings/gateways/${result.id}`),
      }}
      labels={{
        error: 'No se pudieron cargar los gateways.',
        empty: 'No hay gateways',
        emptyMessage: 'Agregue un gateway para obtener la clave con la que publica los mensajes de los collares.',
      }}
      emptyIcon={RadioTower}
      renderItem={(gateway) => <GatewayRow key={gateway.id} gateway={gateway} />}
    />
  );
}
