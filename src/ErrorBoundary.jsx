import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('ErrorBoundary captured an error', { error, info });
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            fontFamily: 'system-ui, sans-serif',
            margin: '10vh auto',
            maxWidth: 520,
            padding: '2.5rem',
            borderRadius: '1.5rem',
            backgroundColor: '#ffffff',
            border: '1px solid rgba(148, 163, 184, 0.35)',
            boxShadow: '0 24px 66px rgba(15, 23, 42, 0.12)',
            textAlign: 'center',
          }}
        >
          <h1 style={{ margin: '0 0 1rem', fontSize: '1.5rem', color: '#0f172a' }}>
            Something went wrong
          </h1>
          <p style={{ margin: '0 0 1.5rem', color: '#475569', lineHeight: 1.6 }}>
            The demo hit an unexpected error. Reload the page to recover the consent flow.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            style={{
              border: 'none',
              borderRadius: '999px',
              padding: '0.75rem 1.5rem',
              fontWeight: 600,
              cursor: 'pointer',
              backgroundImage: 'linear-gradient(135deg, #0f172a, #1f2937)',
              color: '#ffffff',
            }}
          >
            Reload Sovereign Sign In
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
