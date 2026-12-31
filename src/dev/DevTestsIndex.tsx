import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import styles from './styles.module.css';

export default function DevTestsIndex(): ReactNode {
  return (
    <Layout title="Dev test pages" description="Local test pages for 404 and error screens.">
      <main className={styles.page}>
        <div className={styles.metaRow}>
          <span>FIG. 06 / DEV ONLY</span>
          <span>NOT IN PRODUCTION BUILD</span>
        </div>

        <section className={styles.window}>
          <header className={styles.windowBar}>
            <span>( dev.tests )</span>
            <span className={styles.windowButtons} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </header>

          <div className={styles.body}>
            <h1 className={styles.title}>Test screens</h1>
            <p className={styles.text}>
              These pages exist only while the dev server runs. A production build does not
              include them.
            </p>

            <ul className={styles.list}>
              <li>
                <Link to="/dev/404">404 screen</Link>
                <span>Shows the custom page-not-found screen.</span>
              </li>
              <li>
                <Link to="/dev/error">Error screen</Link>
                <span>Throws a render error at once. The boundary reloads the page.</span>
              </li>
              <li>
                <Link to="/dev/error?safe=1">Error screen (safe)</Link>
                <span>Wait for the CRASH NOW button, then press it.</span>
              </li>
              <li>
                <Link to="/__vyx_missing_page__">Real missing URL</Link>
                <span>Opens a URL that does not exist.</span>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </Layout>
  );
}
