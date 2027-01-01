import {useCallback} from 'react';
import type {ReactNode} from 'react';
import Layout from '@theme/Layout';
import ErrorScreen from '@site/src/components/ErrorScreen';
import { CheeringCat } from 'trazo-stickers';

export default function PageNotFound(): ReactNode {
  const retry = useCallback(async () => {
    try {
      const response = await fetch(window.location.href, {cache: 'no-store'});
      if (response.ok) {
        window.location.reload();
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }, []);

  return (
    <Layout title="Page not found" description="This page is not here.">
      <div style={{position: 'absolute', right: 2, top: 2, opacity: 0.8}} aria-hidden="true">
        <CheeringCat size={80} color="#c2185b" rotate={-5} />
      </div>
      <ErrorScreen
        code="404"
        title="page.exe is not responding"
        message="This page is not here. Check the address, or go back to the documentation."
        primaryAction={{label: 'BACK TO DOCS', to: '/docs/intro'}}
        secondaryAction={{label: 'HOME', to: '/'}}
        retry={retry}
        retryIntervalSeconds={5}
      />
    </Layout>
  );
}
