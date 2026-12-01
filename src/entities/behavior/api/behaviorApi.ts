import { apiClient } from '@/shared/api';
import { CowBehaviorSchema } from '../model/behavior';

export function getCowBehavior(cowId: number | string, days = 30) {
  return apiClient(`/analytics/cows/${cowId}/behavior?days=${days}`, { schema: CowBehaviorSchema });
}
