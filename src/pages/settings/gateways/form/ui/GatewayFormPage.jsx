import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { KeyRound } from 'lucide-react';
import {
  FormField, CheckboxGroupField, FormActions, formStyles,
} from '@/shared/ui/form';
import { Page } from '@/shared/ui/page';
import { Card } from '@/shared/ui/card';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { ConfirmDialog } from '@/shared/ui/dialog';
import { useEntityForm } from '@/shared/lib/form';
import { errorMessage } from '@/shared/api';
import { logger } from '@/shared/lib/logger';
import {
  getGateway, createGateway, updateGateway, rotateGatewayApiKey, isRevoked, ApiKeyDialog,
} from '@/entities/gateway';
import styles from './GatewayFormPage.module.css';

const LIST = '/settings/gateways';

const emptyForm = { description: '', options: ['active'] };

const messages = { load: 'No se pudo cargar el gateway.', save: 'No se pudo guardar el gateway.' };

const toForm = (gateway) => ({
  description: gateway.description ?? '',
  options: [
    gateway.supportsOta && 'supportsOta',
    !isRevoked(gateway) && 'active',
  ].filter(Boolean),
});

const OTA_OPTION = {
  value: 'supportsOta',
  label: 'Actualiza firmware (OTA)',
  description: 'Sirve el binario de las actualizaciones a los collares por WiFi.',
};
const ACTIVE_OPTION = {
  value: 'active',
  label: 'Habilitado',
  description: 'Sin marcar, su clave deja de funcionar y no puede publicar mensajes.',
};

export default function GatewayFormPage() {
  const { gatewayId } = useParams();
  const navigate = useNavigate();
  // The key just generated: shown once, then the page goes on
  const [apiKey, setApiKey] = useState(null);
  const [afterKey, setAfterKey] = useState(null);
  const [confirmRotate, setConfirmRotate] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [rotateError, setRotateError] = useState(null);

  const save = ({ description, options }) => {
    const gateway = { description: description.trim(), supportsOta: options.includes('supportsOta') };

    return gatewayId
      ? updateGateway(gatewayId, { ...gateway, active: options.includes('active') })
      : createGateway(gateway);
  };

  const {
    form, handleChange, handleSubmit, loading, saving, error,
  } = useEntityForm({
    id: gatewayId,
    empty: emptyForm,
    load: getGateway,
    toForm,
    validate: (values) => (values.description.trim() ? null : 'Ingrese una descripción.'),
    save,
    onSaved: (created) => {
      if (created?.apiKey) {
        setApiKey(created.apiKey);
        setAfterKey(() => () => navigate(LIST));
      } else {
        navigate(LIST);
      }
    },
    messages,
  });

  const rotate = async () => {
    setConfirmRotate(false);
    setRotateError(null);
    setRotating(true);

    try {
      const rotated = await rotateGatewayApiKey(gatewayId);
      setAfterKey(null);
      setApiKey(rotated.apiKey);
    } catch (err) {
      logger.error('Error generating a gateway API key', err);
      setRotateError(errorMessage(err, 'No se pudo generar la clave.'));
    } finally {
      setRotating(false);
    }
  };

  const closeKey = () => {
    setApiKey(null);
    afterKey?.();
  };

  return (
    <Page
      title={gatewayId ? 'Editar gateway' : 'Nuevo gateway'}
      backTo={LIST}
      width="narrow"
    >
      <Card
        padded
        as="form"
        onSubmit={handleSubmit}
        className={formStyles.form}
      >
        {error && <Alert tone="danger">{error}</Alert>}

        <fieldset disabled={loading} className={formStyles.fieldset}>
          <FormField
            label="Descripción"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Ej. Galpón"
            maxLength={100}
            required
          />

          <CheckboxGroupField
            label="Opciones"
            name="options"
            values={form.options}
            onChange={handleChange}
            options={gatewayId ? [OTA_OPTION, ACTIVE_OPTION] : [OTA_OPTION]}
          />
        </fieldset>

        {!gatewayId && (
          <p className={styles.note}>
            Al guardar se genera la clave de API del gateway. Se muestra una sola vez.
          </p>
        )}

        <FormActions onCancel={() => navigate(-1)} saving={saving} />
      </Card>

      {gatewayId && (
        <section className={styles.section} aria-labelledby="api-key-title">
          <h2 id="api-key-title" className={styles.sectionTitle}>Clave de API</h2>
          <p className={styles.note}>
            Solo se guarda su hash: no se puede volver a ver. Si se perdió o pudo filtrarse, genere
            una nueva y cárguela en el gateway.
          </p>
          {rotateError && <Alert tone="danger">{rotateError}</Alert>}
          <div>
            <Button
              variant="secondary"
              icon={KeyRound}
              loading={rotating}
              disabled={loading}
              onClick={() => setConfirmRotate(true)}
            >
              Generar nueva clave
            </Button>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={confirmRotate}
        title="Generar nueva clave"
        message="La clave actual deja de funcionar en este momento: el gateway no podrá publicar hasta cargarle la nueva."
        confirmLabel="Generar clave"
        danger
        onConfirm={rotate}
        onCancel={() => setConfirmRotate(false)}
      />

      <ApiKeyDialog apiKey={apiKey} onClose={closeKey} />
    </Page>
  );
}
