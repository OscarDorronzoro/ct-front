import { z } from 'zod';

export const GatewaySchema = z.object({
  id: z.number(),
  description: z.string().nullable(),
  // Serves the firmware updates (OTA) to the collars
  supportsOta: z.boolean(),
  // Free frames in its command queue, as it last reported (a message or a poll)
  queueFree: z.number().nullable(),
  queueFreeAt: z.string().nullable(),
  // Revoked: its key doesn't work
  revokedAt: z.string().nullable(),
  createdAt: z.string(),
});

export type Gateway = z.infer<typeof GatewaySchema>;

// A gateway with its new API key: the only time the backend shows it
export const GatewayWithKeySchema = z.object({
  gateway: GatewaySchema,
  apiKey: z.string(),
});

export type GatewayWithKey = z.infer<typeof GatewayWithKeySchema>;

export interface GatewayInput {
  description: string;
  supportsOta: boolean;
}

export interface GatewayUpdate extends GatewayInput {
  // false revokes it
  active: boolean;
}

export function gatewayLabel(gateway: { id: number; description: string | null }) {
  return gateway.description || `Gateway ${gateway.id}`;
}

export const isRevoked = (gateway: { revokedAt: string | null }) => gateway.revokedAt !== null;
