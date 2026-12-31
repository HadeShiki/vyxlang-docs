import {Component} from 'react';
import type {ErrorInfo, ReactNode} from 'react';
import ErrorScreen from '@site/src/components/ErrorScreen';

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

  private retry = (): boolean => {
    window.location.reload();
    return false;
  };

  private reload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    const {error} = this.state;
    if (!error) {
      return this.props.children;
    }

    return (
      <ErrorScreen
        code="500"
        title="vyx.exe hit a crash"
        message="This page stopped while rendering. It will reload automatically."
        detail={error.message || error.name}
        primaryAction={{label: 'RELOAD PAGE', onClick: this.reload}}
        retry={this.retry}
        retryIntervalSeconds={5}
      />
    );
  }
}
