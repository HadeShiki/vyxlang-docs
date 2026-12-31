import {useState} from 'react';
import type {ReactNode} from 'react';
import {useLocation} from '@docusaurus/router';
import Layout from '@theme/Layout';
import styles from './styles.module.css';

const CRASH_MESSAGE = 'VYX_DEV_TEST_RENDER_CRASH: intentional dev test error';

export default function DevError(): ReactNode {
  const {search} = useLocation();
  const safeMode = search.includes('safe=1');
  const [crashed, setCrashed] = useState(!safeMode);

  if (crashed) {
    throw new Error(CRASH_MESSAGE);
  }

  return (
    <Layout title="Dev error test" description="Local test page for the error boundary.">
      <main className={styles.page}>
        <div className={styles.metaRow}>
          <span>FIG. 06 / DEV ONLY</span>
          <span>NOT IN PRODUCTION BUILD</span>
        </div>

        <section className={styles.window}>
          <header className={styles.windowBar}>
            <span>( dev.error )</span>
            <span className={styles.windowButtons} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </header>

          <div className={styles.body}>
            <h1 className={styles.title}>Error boundary test</h1>
            <p className={styles.text}>
              This page is safe now. Press the button to throw a render error. The error
              boundary catches it, shows the 500 screen, and reloads after 5 seconds.
            </p>
            <button className={styles.button} type="button" onClick={() => setCrashed(true)}>
              CRASH NOW
            </button>
          </div>
        </section>
      </main>
    </Layout>
  );
}
