import React from 'react';
import type {ReactNode} from 'react';
import ErrorBoundary from './ErrorBoundary';

export default function Root({children}: {children: ReactNode}): ReactNode {
  return <ErrorBoundary>{children}</ErrorBoundary>;
}
