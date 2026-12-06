import { Activity } from 'lucide-react';
import { Card } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Spinner } from '@/shared/ui/spinner';
import { EmptyState, ErrorState } from '@/shared/ui/list';
import { formatDateTime } from '@/shared/lib/date';
import useCollarEvents from '../model/useCollarEvents';
import { describeEvent } from '../model/collarEvent';
import styles from './CollarEvents.module.css';

// Latest events the collar reported: boots, diagnostics, battery, firmware updates...
export default function CollarEvents({ collarId }) {
  const { events, error, reload } = useCollarEvents(collarId);

  if (error) {
    return <ErrorState title="No se pudieron cargar los eventos." error={error} onRetry={reload} />;
  }

  if (!events) {
    return <div className={styles.loading}><Spinner /></div>;
  }

  if (events.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Activity}
          title="Sin eventos"
          message="Los encendidos, diagnósticos y avisos del collar aparecen acá."
        />
      </Card>
    );
  }

  return (
    <Card>
      <ul className={styles.list} aria-label="Eventos del collar">
        {events.map((event) => {
          const { title, detail, badge } = describeEvent(event);

          return (
            <li key={event.id} className={styles.event}>
              <div className={styles.header}>
                <span className={styles.title}>{title}</span>
                {badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
                <span className={styles.time}>{formatDateTime(event.occurredAt)}</span>
              </div>
              {detail && <div className={styles.detail}>{detail}</div>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
