import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { Spinner } from '@/shared/ui/spinner';
import { StatusChip } from '@/shared/ui/status-chip';
import { EmptyState, ErrorState } from '@/shared/ui/list';
import { formatDay, formatDateTime } from '@/shared/lib/date';
import { formatNumber } from '@/shared/lib/format';
import useCowBehavior from '../model/useCowBehavior';
import {
  STATES, stateShares, dayShares, anomalousDays, fillPeriod,
} from '../model/behaviorSummary';
import styles from './Behavior.module.css';

const DAYS = 30;

const percent = (value) => `${formatNumber(value, { digits: 0 })} %`;

function dayTitle(day) {
  const shares = dayShares(day);
  const parts = [formatDay(day.date)];

  parts.push(shares
    ? STATES.map(({ key, label }) => `${label} ${percent(shares[key])}`).join(', ')
    : 'sin recorrido');

  if (day.anomaly?.isAnomaly) {
    parts.push(`Anómalo: ${day.anomaly.reasons.map((r) => r.label).join(', ')}`);
  }

  return parts.join(' · ');
}

// Behavior of the cow in the last 30 days (resting, grazing, walking) and the days it behaved
// differently from its usual, as computed every day by the machine learning models
export default function CowBehaviorPanel({ cowId }) {
  const { behavior, error, reload } = useCowBehavior(cowId, true, DAYS);

  if (error) {
    return <ErrorState title="No se pudo cargar el comportamiento." error={error} onRetry={reload} />;
  }

  if (!behavior) {
    return <div className={styles.loading}><Spinner /></div>;
  }

  const shares = stateShares(behavior.days);
  const anomalies = anomalousDays(behavior.days);
  const evaluated = behavior.days.filter((d) => d.anomaly).length;
  const period = fillPeriod(behavior.from, behavior.to, behavior.days);
  const { lastRun } = behavior;

  if (!shares && evaluated === 0) {
    return (
      <Card>
        <EmptyState
          icon={Activity}
          title="Todavía sin datos de comportamiento"
          message="Los modelos necesitan algunos días de recorrido de la vaca, y se actualizan una vez por día."
        />
      </Card>
    );
  }

  return (
    <Card padded className={styles.panel}>
      <div className={styles.chips}>
        {anomalies.length > 0 ? (
          <StatusChip tone="warning" icon={AlertTriangle} note={`· últimos ${DAYS} días`}>
            {anomalies.length === 1 ? '1 día anómalo' : `${anomalies.length} días anómalos`}
          </StatusChip>
        ) : (
          evaluated > 0 && (
            <StatusChip tone="success" icon={CheckCircle2} note={`· últimos ${DAYS} días`}>
              Sin días anómalos
            </StatusChip>
          )
        )}
      </div>

      {shares && (
        <>
          <ul className={styles.legend} aria-label="Tiempo de cada comportamiento">
            {STATES.map(({ key, label }) => (
              <li key={key}>
                <span className={`${styles.swatch} ${styles[key]}`} aria-hidden="true" />
                {label}
                {' '}
                <strong>{percent(shares[key])}</strong>
              </li>
            ))}
          </ul>

          <div className={styles.chart} role="img" aria-label={`Comportamiento de cada día de los últimos ${DAYS} días`}>
            {period.map((day) => {
              const dayShare = dayShares(day);
              return (
                <div key={day.date} className={styles.day} title={dayTitle(day)}>
                  <div className={styles.bar}>
                    {dayShare && STATES.map(({ key }) => (
                      <span key={key} className={styles[key]} style={{ height: `${dayShare[key]}%` }} />
                    ))}
                  </div>
                  <span className={day.anomaly?.isAnomaly ? styles.mark : styles.noMark} />
                </div>
              );
            })}
          </div>
          <div className={styles.axis}>
            <span>{formatDay(behavior.from)}</span>
            <span>{formatDay(behavior.to)}</span>
          </div>
        </>
      )}

      {anomalies.length > 0 && (
        <ul className={styles.anomalies} aria-label="Días anómalos">
          {anomalies.map((day) => (
            <li key={day.date}>
              <span className={styles.anomalyDate}>{formatDay(day.date)}</span>
              <span>{day.anomaly.reasons.map((r) => r.label).join(' · ') || 'Combinación inusual de medidas'}</span>
            </li>
          ))}
        </ul>
      )}

      {lastRun && (
        <p className={styles.footnote}>
          {lastRun.ok
            ? `Calculado por los modelos el ${formatDateTime(lastRun.finishedAt)}.`
            : `La última actualización de los modelos falló (${formatDateTime(lastRun.finishedAt)}): los datos pueden estar atrasados.`}
          {' '}
          Las anomalías comparan cada día completo con las 3 semanas anteriores de la misma vaca.
        </p>
      )}
    </Card>
  );
}
