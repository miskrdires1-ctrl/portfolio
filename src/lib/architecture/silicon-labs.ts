import type { ProjectArchitecture } from './types';

// Grounded in the silicon-labs checklist README: a single-page HTML/JavaScript dashboard that
// digitises the school configuration checklist and stores its records in Supabase.
export const siliconLabsArchitecture: ProjectArchitecture = {
  title: 'Silicon Labs checklist — single-page dashboard with Supabase persistence',
  summary:
    'A single-page HTML/JavaScript dashboard digitises the school configuration checklist and approval record; checklist items are marked PASS, Configured or APPROVED and the records are stored in Supabase.',
  nodes: [
    {
      id: 'user',
      label: 'Implementation staff, PMs & admins',
      short: 'Checklist User',
      kind: 'actor',
      col: 0,
      row: 1,
      responsibility:
        'Implementation staff, project managers and school administrators running the configuration checklist after school assessment and before data migration, training, pilot testing and go-live.',
      tech: ['Browser'],
      inputs: ['Checklist dashboard'],
      outputs: ['PASS / Configured / APPROVED marks'],
    },
    {
      id: 'app',
      label: 'Checklist dashboard (SPA)',
      short: 'Checklist Dashboard',
      kind: 'interface',
      col: 1,
      row: 1,
      responsibility:
        'Single-page HTML/JavaScript dashboard digitising the “Silicon Labs School System Configuration — Configuration Checklist & Approval Record”: status controls with progress fills and status chips, plus a one-click light / obsidian dark theme toggle.',
      tech: ['HTML', 'JavaScript', 'CSS'],
      inputs: ['User marks', 'Stored checklist records'],
      outputs: ['Progress fills and status chips', 'Saved checklist records'],
    },
    {
      id: 'supa',
      label: 'Supabase (cloud data store)',
      short: 'Supabase',
      kind: 'external',
      layer: 'external',
      col: 2,
      row: 1,
      responsibility: 'Cloud database where the dashboard stores its checklist records.',
      tech: ['Supabase'],
      inputs: ['Checklist reads and writes'],
      outputs: ['Stored checklist records'],
    },
  ],
  edges: [
    { id: 'e-user-app', from: 'user', to: 'app', type: 'request', label: 'open the checklist' },
    { id: 'e-app-user', from: 'app', to: 'user', type: 'response', label: 'progress & status chips' },
    { id: 'e-app-supa-read', from: 'app', to: 'supa', type: 'db-read', label: 'load checklist records' },
    { id: 'e-app-supa-write', from: 'app', to: 'supa', type: 'db-write', label: 'save PASS / Configured / APPROVED' },
    { id: 'e-supa-app', from: 'supa', to: 'app', type: 'response', label: 'stored records' },
  ],
  flows: [
    {
      id: 'review',
      name: 'Work the checklist & record approvals',
      summary: 'Load records from Supabase, mark items and save the approval state.',
      type: 'db-write',
      steps: [
        { node: 'user', title: 'Open the checklist', detail: 'The user opens the dashboard for the school’s deployment.' },
        { node: 'app', edge: 'e-user-app', title: 'Dashboard loaded', detail: 'The single-page dashboard shows the checklist item controls.' },
        { node: 'supa', edge: 'e-app-supa-read', title: 'Records loaded', detail: 'Existing checklist records are read from Supabase.' },
        { node: 'app', edge: 'e-supa-app', title: 'Checklist rendered', detail: 'Items show their progress fills and status chips.' },
        {
          node: 'app',
          title: 'Mark items',
          detail: 'Each item is marked PASS, Configured or APPROVED; progress updates as items change. The light / obsidian theme toggle is a local display switch.',
        },
        { node: 'supa', edge: 'e-app-supa-write', title: 'Saved', detail: 'The marks are written to Supabase.' },
        { node: 'app', edge: 'e-supa-app', title: 'Confirmed', detail: 'The saved state is confirmed back in the dashboard.' },
      ],
    },
  ],
  notes: ['The dashboard is a single-page HTML/JavaScript app; Supabase is its only external service.'],
};
