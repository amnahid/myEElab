import React, { useState, useRef, useEffect } from 'react';
import { Zap, TrendingUp, Gauge, Radio, ChevronDown, Check, Settings } from 'lucide-react';

export type AnalysisKind = 'interactive' | 'op' | 'tran' | 'ac' | 'dc';

interface AnalysisModeConfig {
  id: AnalysisKind;
  label: string;
  tag: string;
  icon: React.ReactNode;
}

const MODES: AnalysisModeConfig[] = [
  {
    id: 'interactive',
    label: 'Interactive',
    tag: 'live',
    icon: <Zap size={14} />,
  },
  {
    id: 'tran',
    label: 'Transient',
    tag: '.tran',
    icon: <TrendingUp size={14} />,
  },
  {
    id: 'op',
    label: 'DC Op Point',
    tag: '.op',
    icon: <Gauge size={14} />,
  },
  {
    id: 'ac',
    label: 'AC Sweep',
    tag: '.ac',
    icon: <Radio size={14} />,
  },
];

interface AnalysisModeSelectorProps {
  activeAnalysis: AnalysisKind;
  onSelectMode: (mode: AnalysisKind) => void;
  showSettings: boolean;
  onToggleSettings: () => void;
  theme: 'light' | 'dark';
}

export const AnalysisModeSelector: React.FC<AnalysisModeSelectorProps> = ({
  activeAnalysis,
  onSelectMode,
  showSettings,
  onToggleSettings,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeMode = MODES.find((m) => m.id === activeAnalysis) || MODES[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          background: 'var(--bg-subtle)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '5px',
          height: '30px',
          overflow: 'hidden',
        }}
      >
        <button
          type="button"
          className="ui-btn-ghost"
          onClick={() => {
            if (!isOpen && showSettings) {
              onToggleSettings();
            }
            setIsOpen(!isOpen);
          }}
          style={{
            height: '100%',
            padding: '0 8px',
            borderRadius: 0,
            color: 'var(--text-primary)',
            fontSize: '0.8rem',
            fontWeight: 500,
          }}
          title={isOpen ? undefined : 'Simulation Mode'}
        >
          <span style={{ display: 'flex', alignItems: 'center', color: 'var(--signal)' }}>
            {activeMode.icon}
          </span>
          <span style={{ whiteSpace: 'nowrap' }}>{activeMode.label}</span>
          <ChevronDown
            size={13}
            style={{
              color: 'var(--text-muted)',
              transform: isOpen ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.14s ease',
            }}
          />
        </button>

        {activeAnalysis !== 'op' && (
          <>
            <div style={{ width: '1px', height: '16px', background: 'var(--border-subtle)' }} />
            <button
              type="button"
              className="ui-btn-ghost"
              onClick={() => {
                setIsOpen(false);
                onToggleSettings();
              }}
              style={{
                height: '100%',
                padding: '0 7px',
                borderRadius: 0,
                color: showSettings ? 'var(--signal)' : 'var(--text-muted)',
                background: showSettings ? 'var(--bg-active)' : undefined,
              }}
              title="Analysis Settings"
              aria-label="Analysis Settings"
            >
              <Settings size={14} />
            </button>
          </>
        )}
      </div>

      {isOpen && (
        <div
          className="ui-menu"
          role="menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            width: '220px',
            zIndex: 1100,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          {MODES.map((mode) => {
            const isSelected = mode.id === activeAnalysis;
            return (
              <button
                key={mode.id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                data-active={isSelected}
                className="ui-menu-item"
                onClick={() => {
                  onSelectMode(mode.id);
                  setIsOpen(false);
                }}
                style={{ justifyContent: 'space-between' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ display: 'flex', color: isSelected ? 'var(--signal)' : 'var(--text-muted)' }}>
                    {mode.icon}
                  </span>
                  <span>{mode.label}</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {mode.tag}
                  </span>
                  <span style={{ width: '13px', display: 'flex', justifyContent: 'center', color: 'var(--signal)' }}>
                    {isSelected && <Check size={13} />}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
