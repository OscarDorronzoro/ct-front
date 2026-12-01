// What the days of a cow say at a glance

export const STATES = [
  { key: 'grazingMin', label: 'Pastoreo' },
  { key: 'restingMin', label: 'Descanso' },
  { key: 'walkingMin', label: 'Desplazamiento' },
];

// Share (%) of each state over the observed time of the days with behavior, or null without them.
// Weighted by the observed time: a day seen for 6 hours weighs less than a complete one.
export function stateShares(days) {
  const observed = days.reduce((sum, d) => sum + (d.behavior?.observedMin ?? 0), 0);

  if (observed === 0) {
    return null;
  }

  return Object.fromEntries(STATES.map(({ key }) => [
    key,
    (100 * days.reduce((sum, d) => sum + (d.behavior?.[key] ?? 0), 0)) / observed,
  ]));
}

// Share (%) of each state in one day, or null if it wasn't observed
export function dayShares(day) {
  const observed = day.behavior?.observedMin;

  if (!observed) {
    return null;
  }

  return Object.fromEntries(STATES.map(({ key }) => [key, (100 * day.behavior[key]) / observed]));
}

// The anomalous days, the latest first
export function anomalousDays(days) {
  return days.filter((d) => d.anomaly?.isAnomaly).reverse();
}

// Every day of the period ('YYYY-MM-DD', from..to), with the data of the ones that have it: the
// chart shows the missing days as gaps
export function fillPeriod(from, to, days) {
  const byDate = new Map(days.map((d) => [d.date, d]));
  const all = [];

  // At noon UTC: adding days never crosses a date line
  for (let t = Date.parse(`${from}T12:00:00Z`); t <= Date.parse(`${to}T12:00:00Z`); t += 86_400_000) {
    const date = new Date(t).toISOString().slice(0, 10);
    all.push(byDate.get(date) ?? { date, behavior: null, anomaly: null });
  }

  return all;
}
