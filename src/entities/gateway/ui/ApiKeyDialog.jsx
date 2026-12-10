import { useState } from 'react';
import { ConfirmDialog } from '@/shared/ui/dialog';
import { Alert } from '@/shared/ui/alert';
import styles from './ApiKeyDialog.module.css';

// The API key of a gateway, just generated: the only time it can be seen
export default function ApiKeyDialog({ apiKey, onClose }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopied(true);
    } catch {
      // Without access to the clipboard (http): the key is selected to copy it by hand
      document.getElementById('gateway-api-key')?.select();
    }
  };

  return (
    <ConfirmDialog
      open={Boolean(apiKey)}
      title="Clave de API del gateway"
      message="Cárguela en el gateway. No se vuelve a mostrar: si se pierde, hay que generar una nueva."
      confirmLabel={copied ? 'Copiada' : 'Copiar clave'}
      cancelLabel="Listo"
      onConfirm={copy}
      onCancel={onClose}
    >
      <input
        id="gateway-api-key"
        className={styles.key}
        value={apiKey ?? ''}
        readOnly
        aria-label="Clave de API"
        onFocus={(e) => e.target.select()}
      />
      {copied && <Alert tone="success">Clave copiada al portapapeles.</Alert>}
    </ConfirmDialog>
  );
}
