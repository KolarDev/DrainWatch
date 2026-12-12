import { Component, type ErrorInfo, type PropsWithChildren, type ReactNode } from 'react';

interface State { hasError: boolean }
export class AppErrorBoundary extends Component<PropsWithChildren, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('DrainWatch UI error', error, info); }
  render(): ReactNode { return this.state.hasError ? <section className="content-wrap page-section"><div className="notice notice-error"><strong>This section could not load.</strong><span>Refresh the page to try again. Your other data is still safe.</span></div><button className="button button-primary" type="button" onClick={() => this.setState({ hasError: false })}>Try again</button></section> : this.props.children; }
}
