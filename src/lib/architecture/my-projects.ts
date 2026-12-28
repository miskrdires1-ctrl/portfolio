import type { ProjectArchitecture } from './types';

// Grounded in the my-projects README: the earlier Student Bridge deployment kept online as a
// working reference — Next.js app on Vercel with a Prisma data layer.
export const myProjectsArchitecture: ProjectArchitecture = {
  title: 'Student Bridge snapshot — earlier deployment',
  summary:
    'The earlier Student Bridge deployment: a Next.js app on Vercel with a Prisma data layer, covering student data transfer, photo management, the ID card designer, bulk imposition and print production.',
  nodes: [
    {
      id: 'user',
      label: 'Operator (sender / receiver)',
      short: 'Operator',
      kind: 'actor',
      col: 0,
      row: 1,
      responsibility: 'The staff member signing in to transfer student data, manage photos and produce ID cards.',
      tech: ['Browser'],
      inputs: ['Sign-in page', 'App screens'],
      outputs: ['Records, photos, card designs'],
    },
    {
      id: 'app',
      label: 'Student Bridge snapshot app',
      short: 'Snapshot App',
      kind: 'interface',
      col: 1,
      row: 1,
      responsibility:
        'Next.js application on Vercel containing the same core workflows as the main repository: student data transfer, photo management, an ID card designer, bulk imposition and a print production pipeline.',
      tech: ['Next.js', 'TypeScript'],
      inputs: ['Operator actions', 'Stored student records, photos and designs'],
      outputs: ['Saved records, designs and print output'],
    },
    {
      id: 'vercel',
      label: 'Vercel (hosting)',
      short: 'Vercel',
      kind: 'external',
      layer: 'external',
      col: 1,
      row: 0,
      responsibility: 'Hosts this earlier deployment snapshot.',
      tech: ['Vercel'],
      inputs: ['Next.js build'],
      outputs: ['Public deployment'],
    },
    {
      id: 'db',
      label: 'Prisma data layer',
      short: 'Prisma Data Layer',
      kind: 'database',
      col: 2,
      row: 1,
      responsibility:
        'Prisma data layer shared with the main Student Bridge design: students, photos and card data. The database target is configured per deployment and is not named in the repository.',
      tech: ['Prisma'],
      inputs: ['Queries and writes from the app'],
      outputs: ['Rows'],
    },
  ],
  edges: [
    { id: 'e-user-app', from: 'user', to: 'app', type: 'request', label: 'open the sign-in page / use the app' },
    { id: 'e-app-user', from: 'app', to: 'user', type: 'response', label: 'signed-in screens & confirmations' },
    { id: 'e-app-db-read', from: 'app', to: 'db', type: 'db-read', label: 'read accounts, students, photos, designs' },
    { id: 'e-app-db-write', from: 'app', to: 'db', type: 'db-write', label: 'save students, batches, designs' },
    { id: 'e-db-app', from: 'db', to: 'app', type: 'response', label: 'stored rows' },
    { id: 'e-vercel-app', from: 'vercel', to: 'app', type: 'response', label: 'serves the deployment' },
  ],
  flows: [
    {
      id: 'sign-in',
      name: 'Open the deployment & sign in',
      summary: 'The deployment opens on the sign-in page; the operator account comes from the Prisma data layer.',
      type: 'auth',
      steps: [
        { node: 'user', title: 'Open the snapshot deployment', detail: 'The deployment opens on the sign-in page.' },
        { node: 'app', edge: 'e-user-app', title: 'Sign-in submitted', detail: 'The login form posts the operator’s credentials to the app.' },
        { node: 'db', edge: 'e-app-db-read', title: 'Account read', detail: 'The operator account is read through Prisma.' },
        { node: 'app', edge: 'e-db-app', title: 'Session established', detail: 'The app accepts the sign-in and loads the workspace.' },
        { node: 'user', edge: 'e-app-user', title: 'Signed in', detail: 'The operator lands in the Student Bridge workspace.' },
      ],
    },
    {
      id: 'workflow',
      name: 'Student data → ID card → print production',
      summary: 'The core sender → receiver workflow of the snapshot.',
      type: 'request',
      steps: [
        {
          node: 'user',
          title: 'Work on student records',
          detail: 'The sender registers or imports students and attaches photos.',
        },
        {
          node: 'app',
          edge: 'e-user-app',
          title: 'Workspace updates',
          detail: 'Records, photos and card designs are held in the app.',
        },
        {
          node: 'db',
          edge: 'e-app-db-write',
          title: 'Persisted',
          detail: 'Students, batches and card designs are saved through Prisma.',
        },
        {
          node: 'app',
          edge: 'e-db-app',
          title: 'Saved data returned',
          detail: 'The receiver opens the credential directory, designs the ID card, runs bulk imposition and the print production pipeline.',
        },
        {
          node: 'app',
          title: 'Print-ready output',
          detail: 'The production print pipeline turns the imposed cards into the printed sheet.',
        },
      ],
    },
  ],
  notes: [
    'This is the earlier deployment snapshot, kept online as a working reference; the student-bridge case study describes the current source of truth.',
  ],
};
