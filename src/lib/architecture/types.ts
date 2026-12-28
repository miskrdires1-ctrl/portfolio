// Data model for the interactive per-project architecture diagrams.
// Pure data + constants only — safe to import from both server and client components.

export type ArchLayer = 'implemented' | 'external' | 'optional' | 'planned';

export type NodeKind = 'actor' | 'interface' | 'service' | 'database' | 'storage' | 'worker' | 'external';

export type FlowType =
  | 'request'
  | 'response'
  | 'auth'
  | 'db-read'
  | 'db-write'
  | 'file-upload'
  | 'file-download'
  | 'sync';

export interface ArchNode {
  id: string;
  label: string;
  /** Shorter label drawn inside the diagram box (falls back to label). */
  short?: string;
  kind: NodeKind;
  /** Defaults to "implemented". */
  layer?: ArchLayer;
  /** Grid position (column, row). Layout coordinates are derived by the renderer. */
  col: number;
  row: number;
  responsibility: string;
  tech: string[];
  inputs: string[];
  outputs: string[];
}

export interface ArchEdge {
  id: string;
  from: string;
  to: string;
  type: FlowType;
  label?: string;
  /** Defaults to the layer of the source node. */
  layer?: ArchLayer;
}

export interface ArchFlowStep {
  /** Node highlighted at this stage. */
  node: string;
  /** Connection travelled to reach the stage (optional for the first stage). */
  edge?: string;
  title: string;
  detail: string;
}

export interface ArchFlow {
  id: string;
  name: string;
  summary: string;
  /** Dominant flow type — used for the badge accent. */
  type: FlowType;
  steps: ArchFlowStep[];
}

export interface ProjectArchitecture {
  title: string;
  summary: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  flows: ArchFlow[];
  /** Accuracy footnotes shown under the diagram. */
  notes?: string[];
}

export const FLOW_TYPES: FlowType[] = [
  'request',
  'response',
  'auth',
  'db-read',
  'db-write',
  'file-upload',
  'file-download',
  'sync',
];

export const FLOW_TYPE_META: Record<FlowType, { label: string; short: string; color: string; description: string }> = {
  request: {
    label: 'Request',
    short: 'Request',
    color: '#2b5b8c',
    description: 'A client or service asks another component to act.',
  },
  response: {
    label: 'Response',
    short: 'Response',
    color: '#2f7a57',
    description: 'Data or a confirmation is returned to the caller.',
  },
  auth: {
    label: 'Authentication',
    short: 'Auth',
    color: '#a8701c',
    description: 'Credentials, sessions and role checks.',
  },
  'db-read': {
    label: 'Database read',
    short: 'DB read',
    color: '#52548f',
    description: 'Reading stored records.',
  },
  'db-write': {
    label: 'Database write',
    short: 'DB write',
    color: '#7b3f8c',
    description: 'Creating or updating stored records.',
  },
  'file-upload': {
    label: 'File upload',
    short: 'Upload',
    color: '#c0562b',
    description: 'Files or photos written to object storage.',
  },
  'file-download': {
    label: 'File download',
    short: 'Download',
    color: '#157f8a',
    description: 'Files or photos fetched from storage.',
  },
  sync: {
    label: 'Background sync',
    short: 'Sync',
    color: '#5b7a2e',
    description: 'Realtime push or background synchronisation.',
  },
};

export const LAYER_META: Record<ArchLayer, { label: string; short: string; description: string }> = {
  implemented: {
    label: 'Implemented',
    short: 'Implemented',
    description: 'Built and shipped in the project.',
  },
  external: {
    label: 'External service',
    short: 'External',
    description: 'A third-party platform or provider the project actually uses.',
  },
  optional: {
    label: 'Optional integration',
    short: 'Optional',
    description: 'Implemented, but only active when configured.',
  },
  planned: {
    label: 'Planned / proposed',
    short: 'Planned',
    description: 'Not implemented — shown only so it is never mistaken for a shipped feature.',
  },
};

export const KIND_META: Record<NodeKind, { label: string }> = {
  actor: { label: 'User' },
  interface: { label: 'Interface' },
  service: { label: 'Service' },
  database: { label: 'Database' },
  storage: { label: 'Storage' },
  worker: { label: 'Worker' },
  external: { label: 'Platform' },
};

export function nodeLayer(node: ArchNode): ArchLayer {
  return node.layer ?? 'implemented';
}
