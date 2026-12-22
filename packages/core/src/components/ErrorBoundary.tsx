import React from 'react';
import { useEditorStore } from '../store/editorStore';
import { serializeCircuit } from '../models/circuitSerialization';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Unhandled editor error:', error, info);
  }

  private handleDownloadBackup = () => {
    try {
      const circuit = useEditorStore.getState().circuit;
      const json = serializeCircuit(circuit);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = (circuit.name || 'circuit')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-|-$/g, '') || 'circuit';
      a.href = url;
      a.download = `${slug}-backup.myeelab.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export circuit backup:', err);
    }
  };

  private handleResetAndReload = () => {
    try {
      useEditorStore.getState().clearAll();
    } catch {
      try {
        window.localStorage.removeItem('livespice-circuit-storage');
      } catch {
        // ignore storage errors
      }
    }
    window.location.reload();
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--background, #20252A)',
          color: 'var(--foreground, #EEEAE4)',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '24px',
        }}
      >
        <div
          style={{
            maxWidth: '520px',
            width: '100%',
            backgroundColor: 'var(--panel, #323A3F)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '10px',
            padding: '24px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
          }}
        >
          <h2 style={{ margin: '0 0 8px 0', fontSize: '1.25rem' }}>
            Something went wrong
          </h2>
          <p style={{ margin: '0 0 14px 0', fontSize: '0.9rem', opacity: 0.85, lineHeight: 1.5 }}>
            myEElab encountered an unexpected rendering error. You can download a backup of your current circuit before reloading.
          </p>
          {this.state.error?.message && (
            <pre
              style={{
                margin: '0 0 18px 0',
                padding: '10px',
                borderRadius: '6px',
                backgroundColor: 'rgba(0,0,0,0.25)',
                fontSize: '0.78rem',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {this.state.error.message}
            </pre>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              onClick={this.handleDownloadBackup}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'var(--signal, #367985)',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Download Circuit Backup
            </button>
            <button
              onClick={this.handleReload}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: '1px solid currentColor',
                backgroundColor: 'transparent',
                color: 'inherit',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reload Page
            </button>
            <button
              onClick={this.handleResetAndReload}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'var(--accent, #A9553D)',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reset Workspace &amp; Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
