import { useCallback, useEffect, useState } from 'react';
import { getCollarEvents } from '../api/collarApi';
import { logger } from '@/shared/lib/logger';

// Latest events of a collar. Without a collarId (a new collar) nothing is requested.
export default function useCollarEvents(collarId) {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);

  const reload = useCallback(() => {
    if (!collarId) {
      return Promise.resolve();
    }

    return getCollarEvents(collarId)
      .then((data) => {
        setEvents(data);
        setError(null);
      })
      .catch((err) => {
        logger.error('Error loading collar events', err);
        setError(err);
      });
  }, [collarId]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { events, error, reload };
}
