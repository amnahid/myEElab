import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  kind: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  theme: 'light' | 'dark';
}

const ToastItem: React.FC<{
  toast: ToastMessage;
  onDismiss: (id: string) => void;
  theme: 'light' | 'dark';
}> = ({ toast, onDismiss, theme }) => {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4200);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const isDark = theme === 'dark';
  const accentMap: Record<ToastMessage['kind'], string> = {
    success: '#2ecc71',
    error: '#e74c3c',
    warning: '#e67e22',
    info: '#367985',
  };
  const Icon =
    toast.kind === 'success'
      ? CheckCircle
      : toast.kind === 'error'
      ? AlertCircle
      : toast.kind === 'warning'
      ? AlertTriangle
      : Info;

  return (
    <div
      role="status"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 14px',
        borderRadius: '8px',
        backgroundColor: isDark ? '#323A3F' : '#FFFFFF',
        color: isDark ? '#EEEAE4' : '#30383E',
        border: `1px solid ${accentMap[toast.kind]}`,
        borderLeft: `4px solid ${accentMap[toast.kind]}`,
        boxShadow: '0 6px 20px rgba(0,0,0,0.28)',
        minWidth: '240px',
        maxWidth: '400px',
        fontSize: '0.85rem',
        lineHeight: 1.4,
      }}
    >
      <Icon size={17} color={accentMap[toast.kind]} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, wordBreak: 'break-word' }}>{toast.message}</span>
      <button
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        style={{
          background: 'transparent',
          border: 'none',
          color: 'inherit',
          opacity: 0.65,
          cursor: 'pointer',
          padding: '2px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <X size={15} />
      </button>
    </div>
  );
};

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
  theme,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 11000,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((t) => (
        <div key={t.id} style={{ pointerEvents: 'auto' }}>
          <ToastItem toast={t} onDismiss={onDismiss} theme={theme} />
        </div>
      ))}
    </div>
  );
};
