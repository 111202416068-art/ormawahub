import React from 'react';
import ReactDOM from 'react-dom/client';
import PortalOrmawa from './PortalOrmawa.jsx';
import './index.css';

class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, color: '#FCA5A5', background: '#070B19', minHeight: '100vh', fontFamily: 'monospace' }}>
          <h2>Error pada PortalOrmawa.jsx:</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error.toString()}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <PortalOrmawa />
  </ErrorBoundary>
);