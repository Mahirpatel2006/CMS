export interface DiagramNodeData {
  label: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface DiagramNode {
  id: string;
  type: string;
  label: string;
  position: { x: number; y: number };
  data: DiagramNodeData;
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: string;
}

export interface DiagramMetadata {
  title: string;
  description: string;
  version: string;
}

export interface DiagramData {
  diagram_type: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  metadata: DiagramMetadata;
}

export interface AmbiguousResponse {
  ambiguous: true;
  question: string;
}

const VALID_NODE_TYPES = new Set([
  'component',
  'process',
  'database',
  'user',
  'api',
  'service',
]);

const DEFAULT_COLORS: Record<string, string> = {
  component: '#6366f1',
  database: '#f59e0b',
  user: '#10b981',
  api: '#8b5cf6',
  process: '#eab308',
  service: '#ec4899',
};

const VALID_ICONS = new Set([
  'server',
  'database',
  'user',
  'api',
  'gear',
  'cloud',
  'lock',
  'code',
  'shield',
  'email',
  'chart',
  'box',
]);

function autoPosition(index: number, total: number): { x: number; y: number } {
  const cols = Math.ceil(Math.sqrt(total));
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    x: 80 + col * 240,
    y: 80 + row * 180,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseDiagramResponse(rawJson: string): DiagramData | AmbiguousResponse {
  let parsed: any;

  try {
    const cleanedJson = rawJson.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    parsed = JSON.parse(cleanedJson);
  } catch (error) {
    console.error('Failed to parse:', rawJson);
    throw new Error(`AI returned invalid JSON. Please try again.`);
  }

  // Handle ambiguous response
  if (parsed.ambiguous === true) {
    return {
      ambiguous: true,
      question:
        typeof parsed.question === 'string' && parsed.question.length > 0
          ? parsed.question
          : 'Could you provide more details about the system you want to diagram?',
    };
  }

  // Validate nodes array
  if (!Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
    throw new Error('AI generated an empty diagram. Try a more detailed description.');
  }

  const total = parsed.nodes.length;

  const nodes: DiagramNode[] = parsed.nodes.map((n: any, i: number) => {
    const rawType = typeof n.type === 'string' ? n.type.toLowerCase() : 'component';
    const type = VALID_NODE_TYPES.has(rawType) ? rawType : 'component';

    const rawIcon = n.data?.icon;
    const icon = typeof rawIcon === 'string' && VALID_ICONS.has(rawIcon) ? rawIcon : 'server';

    const rawColor = n.data?.color;
    const color =
      typeof rawColor === 'string' && rawColor.startsWith('#')
        ? rawColor
        : DEFAULT_COLORS[type] ?? '#6366f1';

    const posX = typeof n.position?.x === 'number' ? n.position.x : null;
    const posY = typeof n.position?.y === 'number' ? n.position.y : null;
    const position =
      posX !== null && posY !== null ? { x: posX, y: posY } : autoPosition(i, total);

    const label =
      typeof n.label === 'string' && n.label.trim()
        ? n.label.trim()
        : typeof n.data?.label === 'string' && n.data.label.trim()
        ? n.data.label.trim()
        : `Node ${i + 1}`;

    return {
      id: typeof n.id === 'string' && n.id ? n.id : `node_${i + 1}`,
      type,
      label,
      position,
      data: {
        label,
        description: typeof n.data?.description === 'string' ? n.data.description : '',
        icon,
        color,
      },
    };
  });

  const edges: DiagramEdge[] = Array.isArray(parsed.edges)
    ? parsed.edges
        .filter((e: any) => typeof e.source === 'string' && typeof e.target === 'string')
        .map((e: any, i: number) => ({
          id: typeof e.id === 'string' && e.id ? e.id : `edge_${i + 1}`,
          source: e.source,
          target: e.target,
          label: typeof e.label === 'string' ? e.label : '',
          type: ['default', 'step', 'smoothstep', 'straight'].includes(e.type)
            ? e.type
            : 'smoothstep',
        }))
    : [];

  return {
    diagram_type:
      typeof parsed.diagram_type === 'string' ? parsed.diagram_type : 'architecture',
    nodes,
    edges,
    metadata: {
      title:
        typeof parsed.metadata?.title === 'string' && parsed.metadata.title
          ? parsed.metadata.title
          : 'Generated Diagram',
      description:
        typeof parsed.metadata?.description === 'string'
          ? parsed.metadata.description
          : '',
      version:
        typeof parsed.metadata?.version === 'string' ? parsed.metadata.version : '1.0',
    },
  };
}
