import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  theme: 'light' | 'dark';
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
  theme,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const isDark = theme === 'dark';

  return (
    <div
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10500,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: isDark ? '#323A3F' : '#EEEAE4',
          color: isDark ? '#EEEAE4' : '#30383E',
          border: `1px solid ${isDark ? '#4a555c' : '#c0b8ac'}`,
          borderRadius: '10px',
          padding: '20px 24px',
          maxWidth: '420px',
          width: '90%',
          boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {danger && <AlertTriangle size={18} color="#e74c3c" />}
            <h3 style={{ margin: 0, fontSize: '1rem' }}>{title}</h3>
          </div>
          <button
            onClick={onCancel}
            aria-label="Close"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              opacity: 0.7,
              cursor: 'pointer',
              padding: '2px',
              display: 'flex',
            }}
          >
            <X size={18} />
          </button>
        </div>
        <p style={{ margin: '0 0 18px 0', fontSize: '0.88rem', opacity: 0.85, lineHeight: 1.5 }}>
          {message}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            onClick={onCancel}
            style={{
              padding: '7px 14px',
              borderRadius: '6px',
              border: `1px solid ${isDark ? '#5a656d' : '#a8a095'}`,
              background: 'transparent',
              color: 'inherit',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: '7px 14px',
              borderRadius: '6px',
              border: 'none',
              background: danger ? '#e74c3c' : 'var(--signal, #367985)',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
