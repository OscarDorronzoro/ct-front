import { describe, it, expect } from 'vitest';
import {
  stateShares, dayShares, anomalousDays, fillPeriod,
} from './behaviorSummary';

const day = (date, behavior, anomaly = null) => ({ date, behavior, anomaly });
const complete = {
  grazingMin: 720, restingMin: 576, walkingMin: 144, observedMin: 1440,
};
const halfSeen = {
  grazingMin: 0, restingMin: 720, walkingMin: 0, observedMin: 720,
};

describe('stateShares', () => {
  it('weighs each day by its observed time', () => {
    const shares = stateShares([day('2026-11-01', complete), day('2026-11-02', halfSeen)]);

    // (720 + 0) / 2160, (576 + 720) / 2160, 144 / 2160
    expect(shares.grazingMin).toBeCloseTo(33.33);
    expect(shares.restingMin).toBeCloseTo(60);
    expect(shares.walkingMin).toBeCloseTo(6.67);
  });

  it('is null without observed days', () => {
    expect(stateShares([day('2026-11-01', null)])).toBeNull();
  });
});

describe('dayShares', () => {
  it('gives the shares of a day, or null if it was not observed', () => {
    expect(dayShares(day('2026-11-01', complete))).toEqual({ grazingMin: 50, restingMin: 40, walkingMin: 10 });
    expect(dayShares(day('2026-11-01', null))).toBeNull();
  });
});

describe('anomalousDays', () => {
  it('keeps the anomalous ones, the latest first', () => {
    const anomaly = (isAnomaly) => ({ isAnomaly, score: 0.5, reasons: [] });
    const days = [
      day('2026-11-01', complete, anomaly(true)),
      day('2026-11-02', complete, anomaly(false)),
      day('2026-11-03', complete),
      day('2026-11-04', complete, anomaly(true)),
    ];

    expect(anomalousDays(days).map((d) => d.date)).toEqual(['2026-11-04', '2026-11-01']);
  });
});

describe('fillPeriod', () => {
  it('has every day of the period, the missing ones empty', () => {
    const filled = fillPeriod('2026-10-30', '2026-11-02', [day('2026-11-01', complete)]);

    expect(filled.map((d) => d.date)).toEqual(['2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02']);
    expect(filled[2].behavior).toBe(complete);
    expect(filled[0].behavior).toBeNull();
  });
});
