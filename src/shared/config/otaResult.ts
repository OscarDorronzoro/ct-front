// Results of the installation the collar reports after an OTA (otaResult; collar firmware,
// PROTOCOL.md). Success: 0 and then 8. Final errors (7, 9): a new command is needed. Temporary ones
// (2 to 6): the collar retries on its own in 30 minutes. 1 is not an error. The last one reported
// is the one kept.
const OTA_RESULTS: Record<number, { label: string; tone: string }> = {
  0: { label: 'Instalado, validando', tone: 'primary' },
  1: { label: 'Ya tenía esa versión', tone: 'neutral' },
  2: { label: 'Sin conexión WiFi, reintentará', tone: 'warning' },
  3: { label: 'Error del servidor, reintentará', tone: 'warning' },
  4: { label: 'Firma rechazada, reintentará', tone: 'warning' },
  5: { label: 'Descarga fallida, reintentará', tone: 'warning' },
  6: { label: 'Binario dañado, reintentará', tone: 'warning' },
  7: { label: 'Revertido a la versión anterior', tone: 'danger' },
  8: { label: 'Instalado y validado', tone: 'success' },
  9: { label: 'Binario de otra placa', tone: 'danger' },
};

export function otaResultState(otaResult?: number | null) {
  if (otaResult === null || otaResult === undefined) {
    return null;
  }
  return OTA_RESULTS[otaResult] ?? { label: `Instalación: resultado ${otaResult}`, tone: 'neutral' };
}
