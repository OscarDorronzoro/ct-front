import { z } from 'zod';
import { apiClient, jsonBody } from '@/shared/api';
import {
  GatewaySchema, GatewayWithKeySchema, type GatewayInput, type GatewayUpdate,
} from '../model/gateway';

const endpoint = '/gateways';

export function getAllGateways() {
  return apiClient(endpoint, { schema: z.array(GatewaySchema) });
}

export function getGateway(gatewayId: number | string) {
  return apiClient(`${endpoint}/${gatewayId}`, { schema: GatewaySchema });
}

// Returns its API key: shown only now
export function createGateway(gateway: GatewayInput) {
  return apiClient(endpoint, { ...jsonBody('POST', gateway), schema: GatewayWithKeySchema });
}

export async function updateGateway(gatewayId: number | string, gateway: GatewayUpdate) {
  await apiClient(`${endpoint}/${gatewayId}`, jsonBody('PUT', gateway));
}

// A new API key, shown only now: the previous one stops working
export function rotateGatewayApiKey(gatewayId: number | string) {
  return apiClient(`${endpoint}/${gatewayId}/api-key`, { method: 'POST', schema: GatewayWithKeySchema });
}
