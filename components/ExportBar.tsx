'use client';

import type { DiagramData } from '@/lib/diagramParser';

interface ExportBarProps {
  diagram: DiagramData | null;
  isLoading: boolean;
  onExport: (format: 'png' | 'svg' | 'pdf' | 'json') => void;
}

export default function ExportBar({ diagram, isLoading, onExport }: ExportBarProps) {
  const disabled = !diagram || isLoading;

  return (
    <div className="canvas-topbar">
      {diagram && (
        /* Diagram title — IndieFlower for personality */
        <span
          className="font-hand"
          style={{
            fontSize: '15px',
            color: 'var(--text-secondary)',
            marginRight: 'auto',
            paddingLeft: '4px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '40%',
          }}
        >
          {diagram.metadata.title}
        </span>
      )}

      {/* Export buttons — Inter labels */}
      {(['png', 'svg', 'pdf', 'json'] as const).map((fmt) => (
        <button
          key={fmt}
          id={`export-${fmt}`}
          className="export-btn"
          onClick={() => onExport(fmt)}
          disabled={disabled}
          title={`Export as ${fmt.toUpperCase()}`}
          type="button"
          style={disabled ? { opacity: 0.35, cursor: 'not-allowed' } : undefined}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {fmt.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
