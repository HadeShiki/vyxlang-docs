import {useCallback, useEffect, useState} from 'react';
import type {ReactNode} from 'react';
import ErrorBoundary from './ErrorBoundary';
import ErrorScreen from '@site/src/components/ErrorScreen';

function ConnectionGuard({children}: {children: ReactNode}): ReactNode {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setOffline(true);
    }
    const handleOffline = () => setOffline(true);
    const handleOnline = () => setOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const retry = useCallback(async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return false;
    }
    try {
      const target = `${window.location.origin}${window.location.pathname}`;
      const response = await fetch(target, {cache: 'no-store'});
      if (response.ok) {
        setOffline(false);
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }, []);

  if (offline) {
    return (
      <ErrorScreen
        code="OFFLINE"
        title="connection.exe is not responding"
        message="No network connection. Reconnecting automatically."
        primaryAction={{label: 'HOME', to: '/'}}
        retry={retry}
        retryIntervalSeconds={5}
      />
    );
  }

  return <>{children}</>;
}

export default function Root({children}: {children: ReactNode}): ReactNode {
  return (
    <ErrorBoundary>
      <ConnectionGuard>{children}</ConnectionGuard>
    </ErrorBoundary>
  );
}
