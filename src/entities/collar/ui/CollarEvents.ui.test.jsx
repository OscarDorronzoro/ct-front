import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import CollarEvents from './CollarEvents';
import { getCollarEvents } from '../api/collarApi';

vi.mock('../api/collarApi');

const renderEvents = () => render(
  <MemoryRouter>
    <CollarEvents collarId="7" />
  </MemoryRouter>,
);

describe('CollarEvents', () => {
  it('lists the events of the collar in words', async () => {
    getCollarEvents.mockResolvedValue([
      {
        id: 2,
        type: 'diag',
        cowId: null,
        occurredAt: '2026-12-06T10:00:00Z',
        metadata: {
          problems: 17, problemDetail: 0, problemCount: 2, diagReason: 'fault',
        },
      },
      {
        id: 1, type: 'boot', cowId: null, occurredAt: '2026-12-06T09:00:00Z', metadata: { fw: 4 },
      },
    ]);

    renderEvents();

    const items = within(await screen.findByRole('list', { name: 'Eventos del collar' })).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Diagnóstico');
    expect(items[0]).toHaveTextContent('Aviso');
    expect(items[0]).toHaveTextContent('GPS sin datos (2 veces) · Radio reconfigurada');
    expect(items[1]).toHaveTextContent('Encendido');
    expect(getCollarEvents).toHaveBeenCalledWith('7');
  });

  it('says when there are none', async () => {
    getCollarEvents.mockResolvedValue([]);

    renderEvents();

    expect(await screen.findByText('Sin eventos')).toBeInTheDocument();
  });
});
