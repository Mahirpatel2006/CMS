'use client';

import { useRef, useState, useCallback } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import InputPanel from './InputPanel';
import DiagramCanvas from './DiagramCanvas';
import ExportBar from './ExportBar';
import type { DiagramData } from '@/lib/diagramParser';

export default function DiagramApp() {
  /* ── State ── */
  const [userInput, setUserInput] = useState('');
  const [diagramType, setDiagramType] = useState('architecture');
  const [style, setStyle] = useState('default');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ambiguousQuestion, setAmbiguousQuestion] = useState<string | null>(null);
  const [diagramData, setDiagramData] = useState<DiagramData | null>(null);
  const [generationKey, setGenerationKey] = useState(0);

  /* ref forwarded to canvas div — used for exports */
  const canvasRef = useRef<HTMLDivElement>(null);

  /* ── Generate ── */
  const handleGenerate = useCallback(async () => {
    if (!userInput.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    setAmbiguousQuestion(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_input: userInput,
          diagram_type: diagramType,
          options: { style },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        return;
      }

      if (data.ambiguous) {
        setAmbiguousQuestion(data.question);
        return;
      }

      setDiagramData(data as DiagramData);
      setGenerationKey((k) => k + 1);
    } catch {
      setError('Network error — please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [userInput, diagramType, style, isLoading]);

  /* ── Export ── */
  const handleExport = useCallback(
    async (format: 'png' | 'svg' | 'pdf' | 'json') => {
      if (!diagramData) return;
      const title = diagramData.metadata.title;

      if (format === 'json') {
        const { exportAsJson } = await import('@/lib/exporter');
        exportAsJson(diagramData, title);
        return;
      }

      const el = canvasRef.current;
      if (!el) return;

      const { exportAsPng, exportAsSvg, exportAsPdf } = await import('@/lib/exporter');
      if (format === 'png') await exportAsPng(el, title);
      if (format === 'svg') await exportAsSvg(el, title);
      if (format === 'pdf') await exportAsPdf(el, title);
    },
    [diagramData]
  );

  return (
    <ReactFlowProvider>
      <div className="app-layout">
        {/* Left — Input Panel */}
        <InputPanel
          userInput={userInput}
          diagramType={diagramType}
          style={style}
          isLoading={isLoading}
          error={error}
          ambiguousQuestion={ambiguousQuestion}
          onInputChange={setUserInput}
          onTypeChange={setDiagramType}
          onStyleChange={setStyle}
          onGenerate={handleGenerate}
        />

        {/* Right — Canvas */}
        <main className="canvas-area">
          {/* Export bar overlay */}
          <ExportBar
            diagram={diagramData}
            isLoading={isLoading}
            onExport={handleExport}
          />

          {/* Info card below export bar when diagram is ready */}
          {diagramData && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                left: 14,
                zIndex: 10,
                maxWidth: 280,
              }}
            >
              <div className="info-card">
                {/* title uses IndieFlower */}
                <div className="info-title font-hand">{diagramData.metadata.title}</div>
                {/* description uses Inter */}
                {diagramData.metadata.description && (
                  <div className="info-desc">{diagramData.metadata.description}</div>
                )}
                <span className="info-badge">
                  {diagramData.diagram_type.replace('_', ' ')} · v{diagramData.metadata.version}
                </span>
              </div>
            </div>
          )}

          <DiagramCanvas
            diagram={diagramData}
            generationKey={generationKey}
            containerRef={canvasRef}
          />
        </main>
      </div>
    </ReactFlowProvider>
  );
}
