import { z } from 'zod';

// Results of the machine learning models (ctml) for a cow, day by day
const BehaviorSchema = z.object({
  restingMin: z.number(),
  grazingMin: z.number(),
  walkingMin: z.number(),
  // With a known track: the shares are over this time
  observedMin: z.number(),
});

const AnomalyReasonSchema = z.object({
  feature: z.string(),
  direction: z.enum(['high', 'low']),
  z: z.number(),
  // How the producer reads it ('Caminó menos que lo habitual')
  label: z.string(),
});

const AnomalySchema = z.object({
  isAnomaly: z.boolean(),
  score: z.number(),
  // The strongest deviation first
  reasons: z.array(AnomalyReasonSchema),
});

export const BehaviorDaySchema = z.object({
  // YYYY-MM-DD of the farm
  date: z.string(),
  behavior: BehaviorSchema.nullable(),
  // Only complete days of a cow with enough history are compared
  anomaly: AnomalySchema.nullable(),
});

export const CowBehaviorSchema = z.object({
  from: z.string(),
  to: z.string(),
  days: z.array(BehaviorDaySchema),
  lastRun: z.object({
    finishedAt: z.string(),
    ok: z.boolean(),
  }).nullable(),
});

export type BehaviorDay = z.infer<typeof BehaviorDaySchema>;
export type CowBehavior = z.infer<typeof CowBehaviorSchema>;
