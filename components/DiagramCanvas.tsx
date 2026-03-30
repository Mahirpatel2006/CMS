'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  type Node,
  type Edge,
  type OnConnect,
  type DefaultEdgeOptions,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { nodeTypes } from './NodeTypes';
import type { DiagramData } from '@/lib/diagramParser';

interface DiagramCanvasProps {
  diagram: DiagramData | null;
  generationKey: number;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const defaultEdgeOptions: DefaultEdgeOptions = {
  animated: true,
  style: { stroke: 'rgba(124,58,237,0.5)', strokeWidth: 2 },
  labelStyle: { fill: '#6b7280', fontSize: 10, fontFamily: 'Inter, sans-serif' },
  labelBgStyle: { fill: '#09090f', fillOpacity: 0.85 },
  labelBgPadding: [4, 3],
};

export default function DiagramCanvas({
  diagram,
  generationKey,
  containerRef,
}: DiagramCanvasProps) {
  const rfNodes: Node[] = (diagram?.nodes ?? []).map((n) => ({
    id: n.id,
    type: n.type,
    position: n.position,
    data: n.data,
  }));

  const rfEdges: Edge[] = (diagram?.edges ?? []).map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label || undefined,
    type: e.type ?? 'smoothstep',
  }));

  const [nodes, setNodes, onNodesChange] = useNodesState(rfNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(rfEdges);

  // Sync when diagram regenerates (generationKey increments)
  const prevKey = useRef(generationKey);
  useEffect(() => {
    if (generationKey !== prevKey.current) {
      prevKey.current = generationKey;
      setNodes(rfNodes);
      setEdges(rfEdges);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generationKey]);

  const onConnect: OnConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      {!diagram && (
        <div className="canvas-empty">
          <div className="canvas-empty-icon">⚡</div>
          <p className="canvas-empty-title font-hand">Describe your system</p>
          <p className="canvas-empty-sub">
            Type a plain English description in the panel on the left, choose a diagram type, and hit Generate.
          </p>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.2}
        maxZoom={2}
        deleteKeyCode="Delete"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1}
          color="rgba(255,255,255,0.045)"
        />
        <Controls
          position="bottom-right"
          style={{ bottom: 16, right: 16 }}
        />
        <MiniMap
          position="bottom-left"
          style={{ bottom: 16, left: 16 }}
          nodeColor={(n) => (n.data?.color as string) || '#6366f1'}
          maskColor="rgba(9,9,15,0.75)"
        />
      </ReactFlow>
    </div>
  );
}
