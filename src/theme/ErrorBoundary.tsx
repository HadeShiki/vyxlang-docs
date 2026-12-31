import React, {Component} from 'react';
import type {ErrorInfo, ReactNode} from 'react';

type Props = {
  children: ReactNode;
};

type State = {
  error: Error | null;
};

export default class ErrorBoundary extends Component<Props, State> {
  state: State = {error: null};

  static getDerivedStateFromError(error: Error): State {
    return {error};
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[vyx-docs] render error', error, info.componentStack);
  }

  private reload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    const {error} = this.state;
    if (!error) {
      return this.props.children;
    }

    return (
      <main
        role="alert"
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: '2rem',
          background: '#0f0f11',
          color: '#f4ead5',
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
        }}
      >
        <div
          style={{
            maxWidth: '36rem',
            border: '2px solid #f4ead5',
            boxShadow: '8px 8px 0 #f2a8bd',
            background: '#0f0f11',
          }}
        >
          <div
            style={{
              padding: '0.6rem 0.9rem',
              background: '#f4ead5',
              color: '#0f0f11',
              fontWeight: 700,
            }}
          >
            ( PAGE ERROR )
          </div>
          <div style={{padding: '1.4rem'}}>
            <p style={{margin: '0 0 0.9rem', color: '#f2a8bd'}}>
              This page failed to render.
            </p>
            <pre
              style={{
                margin: '0 0 1.4rem',
                padding: '0.8rem',
                border: '2px solid rgba(244, 234, 213, 0.24)',
                whiteSpace: 'pre-wrap',
                fontSize: '0.82rem',
              }}
            >
              {error.message || error.name}
            </pre>
            <button
              type="button"
              onClick={this.reload}
              style={{
                padding: '0.65rem 1.2rem',
                border: '2px solid #f4ead5',
                background: '#f4ead5',
                color: '#0f0f11',
                font: 'inherit',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '4px 4px 0 #f2a8bd',
              }}
            >
              RELOAD PAGE
            </button>
          </div>
        </div>
      </main>
    );
  }
}
