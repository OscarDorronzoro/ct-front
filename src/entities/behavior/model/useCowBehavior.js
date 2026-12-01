import { useCallback, useEffect, useState } from 'react';
import { getCowBehavior } from '../api/behaviorApi';
import { logger } from '@/shared/lib/logger';

// Behavior and anomalies of a cow in the last `days` days.
// enabled: false for users who can't read it (nothing is requested).
export default function useCowBehavior(cowId, enabled, days = 30) {
  const [behavior, setBehavior] = useState(null);
  const [error, setError] = useState(null);

  const reload = useCallback(() => {
    if (!enabled) {
      return Promise.resolve();
    }

    return getCowBehavior(cowId, days)
      .then((data) => {
        setBehavior(data);
        setError(null);
      })
      .catch((err) => {
        logger.error('Error loading behavior', err);
        setError(err);
      });
  }, [cowId, enabled, days]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { behavior, error, reload };
}
