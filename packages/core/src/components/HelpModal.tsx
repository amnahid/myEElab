import React, { useEffect } from 'react';
import { X, HelpCircle, Keyboard, Zap } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'light' | 'dark';
}

const SHORTCUTS: { keys: string; action: string }[] = [
  { keys: 'P or A', action: 'Open Component Library Browser' },
  { keys: 'R', action: 'Rotate selected component(s) 90°' },
  { keys: 'M', action: 'Flip / mirror selected component(s)' },
  { keys: 'Delete / Backspace', action: 'Delete selected components or wires' },
  { keys: 'Ctrl + C / X / V', action: 'Copy / Cut / Paste selection' },
  { keys: 'Ctrl + D', action: 'Duplicate selection' },
  { keys: 'Ctrl + A', action: 'Select all components and wires' },
  { keys: 'Ctrl + Z / Ctrl + Y', action: 'Undo / Redo (or Ctrl + Shift + Z)' },
  { keys: 'Arrow / Shift + Arrow', action: 'Nudge selection (10px / 20px)' },
  { keys: 'Esc', action: 'Return to Select mode / close dialogs' },
  { keys: '?', action: 'Open this Help & Shortcuts guide' },
];

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, theme }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const bg = isDark ? '#262D32' : '#EEEAE4';
  const cardBg = isDark ? '#323A3F' : '#E2DCD3';
  const border = isDark ? '#4a555c' : '#c0b8ac';
  const text = isDark ? '#EEEAE4' : '#30383E';

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10500,
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: bg,
          color: text,
          border: `1px solid ${border}`,
          borderRadius: '10px',
          maxWidth: '640px',
          width: '100%',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 12px 36px rgba(0,0,0,0.4)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            backgroundColor: cardBg,
            borderBottom: `1px solid ${border}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HelpCircle size={20} color="var(--signal, #367985)" />
            <h2 style={{ margin: 0, fontSize: '1.05rem' }}>myEElab Quick Guide &amp; Shortcuts</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close help"
            style={{
              background: 'transparent',
              border: 'none',
              color: text,
              opacity: 0.75,
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Zap size={16} color="var(--signal, #367985)" />
              Getting Started
            </h3>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.86rem', lineHeight: 1.65, opacity: 0.9 }}>
              <li><strong>Place parts:</strong> Click any symbol in the left toolbar or press <kbd>P</kbd> to search the full library.</li>
              <li><strong>Draw wires:</strong> Choose the Wire tool (or click directly on any component pin) and click pins/corners to route orthogonally.</li>
              <li><strong>Live simulation:</strong> ngspice runs automatically in your browser (WebAssembly) whenever Auto is ON — click any component to edit values or toggle switches.</li>
              <li><strong>Probe waveforms:</strong> Select the Probe tool and click any wire/node to plot Transient or AC Bode curves in the bottom scope.</li>
              <li><strong>Dual view &amp; instruments:</strong> Toggle <strong>Breadboard</strong> for physical parts, or add a Multimeter / Oscilloscope from the library.</li>
              <li><strong>Save, share &amp; export:</strong> Use <strong>File ▾</strong> to load examples, copy a shareable URL link, save/open <code>.myeelab.json</code> files, or export SPICE <code>.cir</code> netlists.</li>
            </ul>
          </section>

          <section>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Keyboard size={16} color="var(--signal, #367985)" />
              Keyboard Shortcuts
            </h3>
            <div
              style={{
                border: `1px solid ${border}`,
                borderRadius: '8px',
                overflow: 'hidden',
              }}
            >
              {SHORTCUTS.map((row, idx) => (
                <div
                  key={row.keys}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    fontSize: '0.84rem',
                    backgroundColor: idx % 2 === 0 ? cardBg : 'transparent',
                    borderBottom: idx < SHORTCUTS.length - 1 ? `1px solid ${border}` : 'none',
                    gap: '12px',
                  }}
                >
                  <span style={{ opacity: 0.9 }}>{row.action}</span>
                  <kbd
                    style={{
                      padding: '2px 7px',
                      borderRadius: '4px',
                      border: `1px solid ${border}`,
                      backgroundColor: bg,
                      fontFamily: 'monospace',
                      fontSize: '0.78rem',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {row.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
