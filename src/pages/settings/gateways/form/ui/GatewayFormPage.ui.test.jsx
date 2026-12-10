import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router';
import GatewayFormPage from './GatewayFormPage';
import {
  createGateway, getGateway, updateGateway, rotateGatewayApiKey,
} from '@/entities/gateway';

vi.mock('@/entities/gateway/api/gatewayApi');

const gateway = {
  id: 2,
  description: 'Galpón',
  supportsOta: true,
  queueFree: 12,
  queueFreeAt: null,
  revokedAt: null,
  createdAt: '2026-03-01T12:00:00.000Z',
};

function renderForm(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/settings/gateways/new" element={<GatewayFormPage />} />
        <Route path="/settings/gateways/:gatewayId" element={<GatewayFormPage />} />
        <Route path="/settings/gateways" element={<p>Lista de gateways</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

describe('GatewayFormPage', () => {
  beforeEach(() => {
    createGateway.mockResolvedValue({ gateway, apiKey: 'ctgw_nueva' });
    getGateway.mockResolvedValue(gateway);
    updateGateway.mockResolvedValue(undefined);
    rotateGatewayApiKey.mockResolvedValue({ gateway, apiKey: 'ctgw_rotada' });
  });

  it('creates the gateway and shows its key once, before going back to the list', async () => {
    const user = renderForm('/settings/gateways/new');

    await user.type(screen.getByLabelText(/Descripción/), '  Galpón ');
    await user.click(screen.getByLabelText(/Actualiza firmware/));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(createGateway).toHaveBeenCalledWith({ description: 'Galpón', supportsOta: true });
    expect(screen.getByRole('textbox', { name: 'Clave de API' })).toHaveValue('ctgw_nueva');
    expect(screen.queryByText('Lista de gateways')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Listo' }));

    expect(await screen.findByText('Lista de gateways')).toBeInTheDocument();
  });

  it('revokes it by unchecking it', async () => {
    const user = renderForm('/settings/gateways/2');

    await user.click(await screen.findByLabelText(/Habilitado/));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(updateGateway).toHaveBeenCalledWith('2', { description: 'Galpón', supportsOta: true, active: false });
    expect(await screen.findByText('Lista de gateways')).toBeInTheDocument();
  });

  it('generates a new key after confirming, and stays in the form', async () => {
    const user = renderForm('/settings/gateways/2');

    await user.click(await screen.findByRole('button', { name: 'Generar nueva clave' }));
    expect(rotateGatewayApiKey).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Generar clave' }));

    expect(rotateGatewayApiKey).toHaveBeenCalledWith('2');
    expect(await screen.findByRole('textbox', { name: 'Clave de API' })).toHaveValue('ctgw_rotada');

    await user.click(screen.getByRole('button', { name: 'Listo' }));

    expect(screen.queryByRole('textbox', { name: 'Clave de API' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Editar gateway' })).toBeInTheDocument();
  });
});
