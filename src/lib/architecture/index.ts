import type { ArchEdge, ArchFlow, ArchNode, ProjectArchitecture } from './types';
import { studentBridgeArchitecture } from './student-bridge';
import { aureviaArchitecture } from './aurevia';
import { schoolApksArchitecture } from './school-apks';
import { schoollinkAdminArchitecture } from './schoollink-admin';
import { nexoraArchitecture } from './nexora';
import { docintelArchitecture } from './docintel';
import { myProjectsArchitecture } from './my-projects';
import { siliconLabsArchitecture } from './silicon-labs';
import { aureviaPrototypesArchitecture } from './aurevia-prototypes';

export const PROJECT_ARCHITECTURES: Record<string, ProjectArchitecture> = {
  'student-bridge': studentBridgeArchitecture,
  aurevia: aureviaArchitecture,
  'school-apks': schoolApksArchitecture,
  'schoollink-admin': schoollinkAdminArchitecture,
  nexora: nexoraArchitecture,
  docintel: docintelArchitecture,
  'my-projects': myProjectsArchitecture,
  'silicon-labs-checklist': siliconLabsArchitecture,
  'aurevia-prototypes': aureviaPrototypesArchitecture,
};

function clip(text: string, max: number) {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/**
 * Diagram for a project that has no hand-authored architecture yet: built only from the
 * project's own stored fields (title, tech stack, architecture lines) so it never invents parts.
 */
export function buildFallbackArchitecture(input: {
  title: string;
  techStack: string[];
  architecture: string[];
}): ProjectArchitecture {
  const parts = input.architecture.map((l) => l.trim()).filter(Boolean).slice(0, 5);
  const partLines = parts.length > 0 ? parts : ['Core components'];
  const rowOffset = partLines.length === 1 ? 1 : 0;

  const nodes: ArchNode[] = [
    {
      id: 'user',
      label: 'User',
      short: 'User',
      kind: 'actor',
      col: 0,
      row: 1,
      responsibility: `People who use ${input.title}.`,
      tech: [],
      inputs: [],
      outputs: [],
    },
    {
      id: 'app',
      label: clip(input.title, 26),
      short: clip(input.title, 20),
      kind: 'interface',
      col: 1,
      row: 1,
      responsibility: `The application surface of ${input.title}.`,
      tech: input.techStack,
      inputs: ['User actions'],
      outputs: ['Screens and results'],
    },
    ...partLines.map<ArchNode>((line, i) => ({
      id: `part-${i}`,
      label: clip(line, 28),
      short: clip(line, 20),
      kind: 'service',
      col: 2,
      row: i + rowOffset,
      responsibility: line,
      tech: [],
      inputs: [],
      outputs: [],
    })),
  ];

  const edges: ArchEdge[] = [
    { id: 'e-user-app', from: 'user', to: 'app', type: 'request', label: 'uses' },
    { id: 'e-app-user', from: 'app', to: 'user', type: 'response', label: 'screens & results' },
    ...partLines.flatMap<ArchEdge>((_, i) => [
      { id: `e-app-part-${i}`, from: 'app', to: `part-${i}`, type: 'request', label: 'interacts with' },
      { id: `e-part-${i}-app`, from: `part-${i}`, to: 'app', type: 'response', label: 'result' },
    ]),
  ];

  const flows: ArchFlow[] = [
    {
      id: 'overview',
      name: 'Overview flow',
      summary: 'A generic walk through the project’s stored architecture lines.',
      type: 'request',
      steps: [
        { node: 'user', title: 'Request starts', detail: `A user interacts with ${input.title}.` },
        { node: 'app', edge: 'e-user-app', title: 'Application layer', detail: 'The application receives the request.' },
        {
          node: 'part-0',
          edge: 'e-app-part-0',
          title: 'Component',
          detail: partLines[0],
        },
        { node: 'app', edge: 'e-part-0-app', title: 'Result returned', detail: 'The component responds to the application layer.' },
        { node: 'user', edge: 'e-app-user', title: 'Delivered', detail: 'The result is rendered for the user.' },
      ],
    },
  ];

  return {
    title: `${input.title} — architecture overview`,
    summary:
      'This diagram is generated from the project’s stored architecture notes because no hand-authored diagram is registered for it yet.',
    nodes,
    edges,
    flows,
    notes: ['Auto-generated from stored project fields — add a dedicated diagram in src/lib/architecture to replace it.'],
  };
}

export function getProjectArchitecture(
  slug: string,
  fallback: { title: string; techStack: string[]; architecture: string[] },
): ProjectArchitecture {
  return PROJECT_ARCHITECTURES[slug] ?? buildFallbackArchitecture(fallback);
}

export type { ProjectArchitecture };
