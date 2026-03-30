'use client';

const DIAGRAM_TYPES = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'workflow', label: 'Workflow' },
  { id: 'database_schema', label: 'Database' },
];

interface InputPanelProps {
  userInput: string;
  diagramType: string;
  style: string;
  isLoading: boolean;
  error: string | null;
  ambiguousQuestion: string | null;
  onInputChange: (v: string) => void;
  onTypeChange: (v: string) => void;
  onStyleChange: (v: string) => void;
  onGenerate: () => void;
}

export default function InputPanel({
  userInput,
  diagramType,
  style,
  isLoading,
  error,
  ambiguousQuestion,
  onInputChange,
  onTypeChange,
  onStyleChange,
  onGenerate,
}: InputPanelProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      onGenerate();
    }
  };

  return (
    <aside className="input-panel">
      {/* Header */}
      <div className="panel-header">
        <div className="panel-logo">
          <div className="logo-icon">⚡</div>
          <div>
            {/* IndieFlower for the brand name */}
            <div className="logo-name">DiagramAI</div>
            {/* Inter for the tagline */}
            <div className="logo-sub">NL → Diagrams</div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="panel-body">

        {/* Diagram type selector */}
        <div>
          <div className="field-label">Diagram Type</div>
          <div className="type-tabs">
            {DIAGRAM_TYPES.map((t) => (
              <button
                key={t.id}
                className={`type-tab${diagramType === t.id ? ' active' : ''}`}
                onClick={() => onTypeChange(t.id)}
                type="button"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Natural language input */}
        <div>
          <div className="field-label">Describe your system</div>
          <textarea
            id="nl-input"
            className="nl-textarea"
            value={userInput}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              diagramType === 'architecture'
                ? 'e.g. Build a system with a React frontend, Node.js backend, Redis cache, and PostgreSQL database…'
                : diagramType === 'workflow'
                ? 'e.g. User submits form → validation → send email notification → update database → redirect…'
                : 'e.g. A blog platform with Users, Posts, Comments, Tags, and Category tables…'
            }
            disabled={isLoading}
            rows={5}
          />
          <p style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '5px' }}>
            ⌘ + Enter to generate
          </p>
        </div>

        {/* Style */}
        <div>
          <div className="field-label">Detail Level</div>
          <select
            className="style-select"
            value={style}
            onChange={(e) => onStyleChange(e.target.value)}
            disabled={isLoading}
          >
            <option value="minimal">Minimal — 3–5 nodes</option>
            <option value="default">Balanced — 4–8 nodes</option>
            <option value="detailed">Detailed — full breakdown</option>
          </select>
        </div>

        {/* Generate button */}
        <button
          id="generate-btn"
          className="generate-btn"
          onClick={onGenerate}
          disabled={isLoading || !userInput.trim()}
          type="button"
        >
          {isLoading ? (
            <>
              <div className="btn-spinner" />
              Generating…
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              Generate Diagram
            </>
          )}
        </button>

        {/* Ambiguity card */}
        {ambiguousQuestion && !isLoading && (
          <div className="ambiguity-card">
            <div className="ambiguity-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              Needs Clarification
            </div>
            {/* Question uses Inter for readability */}
            <p className="ambiguity-question">{ambiguousQuestion}</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px' }}>
              Update your description above and generate again.
            </p>
          </div>
        )}

        {/* Error card */}
        {error && !isLoading && (
          <div className="error-card">
            <strong>Error:</strong> {error}
          </div>
        )}
      </div>
    </aside>
  );
}
