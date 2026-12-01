// Board (hardware) versions of the collar (backend: board.constants). The collar reports its board
// on boot, and each firmware is built for one.
export const BOARD_VERSIONS = [
  { value: 1, label: 'Prototipo' },
  { value: 2, label: 'v10C' },
];

// A collar that never reported its board runs the prototype one
export const DEFAULT_BOARD_VERSION = 1;

export const boardOf = (item: { boardVersion?: number | null }) => (
  item.boardVersion ?? DEFAULT_BOARD_VERSION
);

export function boardLabel(boardVersion?: number | null) {
  const board = boardVersion ?? DEFAULT_BOARD_VERSION;

  return BOARD_VERSIONS.find((b) => b.value === board)?.label ?? `Placa ${board}`;
}
