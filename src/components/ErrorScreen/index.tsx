import {useCallback, useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import styles from './styles.module.css';

export type ErrorAction = {
  label: string;
  to?: string;
  onClick?: () => void;
};

type Props = {
  code: string;
  title: string;
  message: string;
  detail?: string;
  primaryAction?: ErrorAction;
  secondaryAction?: ErrorAction;
  retry?: () => Promise<boolean> | boolean;
  retryIntervalSeconds?: number;
};

function ActionButton({action, variant}: {action: ErrorAction; variant: 'primary' | 'secondary'}) {
  const className = variant === 'primary' ? styles.primaryButton : styles.secondaryButton;
  if (action.to) {
    return (
      <Link className={className} to={action.to}>
        {action.label}
      </Link>
    );
  }
  return (
    <button className={className} type="button" onClick={action.onClick}>
      {action.label}
    </button>
  );
}

export default function ErrorScreen({
  code,
  title,
  message,
  detail,
  primaryAction,
  secondaryAction,
  retry,
  retryIntervalSeconds = 5,
}: Props): ReactNode {
  const [seconds, setSeconds] = useState(retryIntervalSeconds);
  const [attempts, setAttempts] = useState(0);
  const [checking, setChecking] = useState(false);
  const checkingRef = useRef(false);
  const retryRef = useRef(retry);
  const intervalRef = useRef(retryIntervalSeconds);
  retryRef.current = retry;
  intervalRef.current = retryIntervalSeconds;

  const runRetry = useCallback(async () => {
    if (checkingRef.current || !retryRef.current) {
      return;
    }
    checkingRef.current = true;
    setChecking(true);
    let ok = false;
    try {
      ok = Boolean(await retryRef.current());
    } catch {
      ok = false;
    }
    setAttempts((count) => count + 1);
    setSeconds(intervalRef.current);
    checkingRef.current = false;
    setChecking(false);
  }, []);

  useEffect(() => {
    if (!retry) {
      return undefined;
    }
    if (seconds <= 0) {
      void runRetry();
      return undefined;
    }
    const id = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [seconds, retry, runRetry]);

  const progress = Math.max(
    0,
    Math.min(100, Math.round(((retryIntervalSeconds - seconds) / retryIntervalSeconds) * 100)),
  );

  return (
    <main className={styles.page} role="alert">
      <div className={styles.metaRow}>
        <span>FIG. 05 / SYSTEM MESSAGE</span>
        <span>PRIORITY: NONE OF YOUR BUSINESS</span>
      </div>

      <section className={styles.window}>
        <header className={styles.windowBar}>
          <span>( ERROR.{code} )</span>
          <span className={styles.windowButtons} aria-hidden="true">
            <i />
            <i />
            <i className={styles.closeButton} />
          </span>
        </header>

        <div className={styles.body}>
          <div className={styles.spinnerWrap} aria-hidden="true">
            <div className={styles.spinner}>
              {Array.from({length: 8}).map((_, index) => (
                <span
                  key={index}
                  style={{transform: `rotate(${index * 45}deg) translateY(-21px)`}}
                />
              ))}
            </div>
          </div>

          <p className={styles.code}>{code}</p>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.message}>{message}</p>
          {detail ? <pre className={styles.detail}>{detail}</pre> : null}

          {retry ? (
            <div className={styles.reconnect}>
              <div className={styles.reconnectRow}>
                <span className={styles.blink}>WAKING UP...</span>
                <span>{progress}%</span>
                <span>ATTEMPT {String(attempts).padStart(2, '0')}</span>
                <span>{checking ? 'CHECKING' : `RETRY IN ${seconds}s`}</span>
              </div>
              <div className={styles.bar}>
                <div className={styles.barFill} style={{width: `${progress}%`}} />
              </div>
              <button
                className={styles.retryButton}
                type="button"
                onClick={() => void runRetry()}
                disabled={checking}
              >
                {checking ? 'CHECKING...' : 'RETRY NOW'}
              </button>
            </div>
          ) : null}

          <div className={styles.actions}>
            {primaryAction ? <ActionButton action={primaryAction} variant="primary" /> : null}
            {secondaryAction ? <ActionButton action={secondaryAction} variant="secondary" /> : null}
          </div>

          <p className={styles.footNote}>
            ERROR 0x00D0: HUMAN TOO EAGER. RETRY AFTER SECOND BREAKFAST.
          </p>
        </div>
      </section>

      <p className={styles.brand}>( vyx )</p>
    </main>
  );
}
