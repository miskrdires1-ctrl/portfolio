import type { ProjectArchitecture } from './types';

// Grounded in the AUREVIA README: MANAGE (Next.js 15), API (NestJS 11 + Prisma + PostgreSQL),
// MOBILE (Kotlin/Compose/Room) and GUEST (/guest/[token]) with the QR → kitchen → waiter →
// cashier → proof → KPI service flow.
export const aureviaArchitecture: ProjectArchitecture = {
  title: 'AUREVIA — four surfaces, one API',
  summary:
    'AUREVIA MANAGE, MOBILE and GUEST all talk to the NestJS API, which owns data, permissions and money in PostgreSQL and pushes live changes through Socket.IO. Guests pay into the business’s own accounts and the cashier verifies a waiter-photographed proof.',
  nodes: [
    {
      id: 'guest',
      label: 'AUREVIA GUEST (QR page)',
      short: 'AUREVIA GUEST',
      kind: 'interface',
      col: 0,
      row: 0,
      responsibility:
        'Tokenised web ordering page opened from a table QR code (/guest/[token]): menu with per-item prep times, configurator, cart, live order status with ETA, payment instructions, waiter / bill requests and feedback.',
      tech: ['Next.js 15', 'Tokenised route /guest/[token]'],
      inputs: ['Table QR token', 'Menu and prep times', 'Live order status', 'Payment instructions'],
      outputs: ['Orders and cart items', 'Waiter / bill requests', 'Feedback ratings and comments'],
    },
    {
      id: 'mobile',
      label: 'AUREVIA MOBILE (staff app)',
      short: 'AUREVIA MOBILE',
      kind: 'interface',
      col: 0,
      row: 1,
      responsibility:
        'Offline-first staff app for waiters, kitchen, cashiers and reception: floor orders, kitchen status, cashier POS actions, queued non-financial waiter transitions and proof-photo capture.',
      tech: ['Kotlin', 'Jetpack Compose', 'Room', 'WorkManager'],
      inputs: ['Staff sign-in', 'Orders and kitchen tickets', 'Cashier payment requests'],
      outputs: ['Order / kitchen state transitions', 'Payment proof photos', 'Payments received'],
    },
    {
      id: 'manage',
      label: 'AUREVIA MANAGE (console)',
      short: 'AUREVIA MANAGE',
      kind: 'interface',
      col: 0,
      row: 2,
      responsibility:
        'Next.js 15 console for owners, managers, finance and platform admins: overview, branches, team, menu, orders, kitchen display, tables & QR, service requests, POS, finance, reports and the KPI dashboard.',
      tech: ['Next.js 15', 'TypeScript', 'App Router'],
      inputs: ['Dashboard data', 'Orders, bills and proof photos', 'KPI aggregates'],
      outputs: ['Menu and table / QR configuration', 'POS actions and payment requests', 'Payment verification'],
    },
    {
      id: 'api',
      label: 'AUREVIA API (NestJS)',
      short: 'AUREVIA API',
      kind: 'service',
      col: 1,
      row: 1,
      responsibility:
        'Source of truth for data, permissions and money: auth and RBAC, tenants and branches, restaurant (menu, QR, orders, kitchen, service requests), finance (POS, bills, payments, receipts, refunds, append-only ledger), audit and the realtime gateway. The console proxies /api/v1 on the same origin so session cookies stay first-party.',
      tech: ['NestJS 11', 'Prisma', 'REST /api/v1', 'Socket.IO', 'JWT + refresh-token rotation'],
      inputs: ['Authenticated requests from GUEST, MOBILE and MANAGE', 'Proof photo uploads'],
      outputs: ['JSON responses', 'Realtime events', 'Receipts and ledger entries'],
    },
    {
      id: 'rt',
      label: 'Realtime gateway (Socket.IO)',
      short: 'Socket.IO Gateway',
      kind: 'service',
      col: 2,
      row: 0,
      responsibility:
        'Realtime gateway in the API process that publishes order and kitchen status changes so guest pages and staff screens update live.',
      tech: ['Socket.IO'],
      inputs: ['Order / kitchen events from the API'],
      outputs: ['Live status updates to open screens'],
    },
    {
      id: 'pg',
      label: 'PostgreSQL + row-level security',
      short: 'PostgreSQL + RLS',
      kind: 'database',
      col: 2,
      row: 1,
      responsibility:
        'Primary data store accessed through Prisma (71 models, 4 migrations): tenants, branches, menu, orders, bills, payments, receipts, ledger and audit. Row-level security isolates each tenant.',
      tech: ['PostgreSQL', 'Prisma', 'Row-level security'],
      inputs: ['Tenant-scoped writes and queries'],
      outputs: ['Rows and aggregates'],
    },
    {
      id: 'proof',
      label: 'Payment proof document',
      short: 'Payment Proof',
      kind: 'storage',
      col: 2,
      row: 2,
      responsibility:
        'The waiter-captured photo of the guest’s confirmation SMS / transaction, downscaled, JPEG-compressed and uploaded as the payment request’s proof document. The cashier enlarges it on the bill in POS; coverage feeds the KPI dashboard.',
      tech: ['Android camera', 'JPEG compression', 'Magic-byte + size checks', 'Authenticated no-store serving'],
      inputs: ['Proof photo from AUREVIA MOBILE'],
      outputs: ['Proof shown to the cashier in POS', 'Proof-coverage KPI input'],
    },
    {
      id: 'pay',
      label: 'Business payment accounts',
      short: 'Business Accounts',
      kind: 'external',
      layer: 'external',
      col: 3,
      row: 0,
      responsibility:
        'The business’s own mobile-money and bank accounts (configured under Finance → Payment methods). The platform shows the instructions and records the cashier’s confirmation — it never holds or moves the money itself.',
      tech: ['Telebirr', 'CBE Birr', 'Bank of Abyssinia', 'CBE bank transfer'],
      inputs: ['Guest transfers outside the platform'],
      outputs: ['Confirmation SMS / transaction the waiter photographs'],
    },
  ],
  edges: [
    { id: 'e-guest-api', from: 'guest', to: 'api', type: 'request', label: 'place order / request bill' },
    { id: 'e-api-guest', from: 'api', to: 'guest', type: 'response', label: 'live status, ETA, payment instructions' },
    { id: 'e-mobile-api', from: 'mobile', to: 'api', type: 'request', label: 'authenticated /api/v1 calls' },
    { id: 'e-api-mobile', from: 'api', to: 'mobile', type: 'response', label: 'order & kitchen data' },
    { id: 'e-mobile-api-upload', from: 'mobile', to: 'api', type: 'file-upload', label: 'payment proof photo' },
    { id: 'e-manage-api', from: 'manage', to: 'api', type: 'request', label: 'console /api/v1 proxy' },
    { id: 'e-api-manage', from: 'api', to: 'manage', type: 'response', label: 'dashboard data + proof view' },
    { id: 'e-api-rt', from: 'api', to: 'rt', type: 'sync', label: 'emit order / kitchen events' },
    { id: 'e-rt-guest', from: 'rt', to: 'guest', type: 'sync', label: 'live status updates' },
    { id: 'e-api-pg-read', from: 'api', to: 'pg', type: 'db-read', label: 'tenant-scoped queries' },
    { id: 'e-api-pg-write', from: 'api', to: 'pg', type: 'db-write', label: 'orders, payments, ledger' },
    { id: 'e-pg-api', from: 'pg', to: 'api', type: 'response', label: 'rows and aggregates' },
    { id: 'e-api-pay', from: 'api', to: 'pay', type: 'response', label: 'configured account numbers + amount' },
    { id: 'e-api-proof', from: 'api', to: 'proof', type: 'file-upload', label: 'store compressed proof photo' },
    { id: 'e-proof-api', from: 'proof', to: 'api', type: 'response', label: 'served no-store with auth' },
  ],
  flows: [
    {
      id: 'qr-order',
      name: 'Guest QR order → kitchen → live status',
      summary: 'Request, database write, realtime event and live response for a table order.',
      type: 'request',
      steps: [
        {
          node: 'guest',
          title: 'Scan the table QR',
          detail: 'The guest opens the tokenised page (/guest/[token]) and sees the menu with per-item prep times.',
        },
        {
          node: 'api',
          edge: 'e-guest-api',
          title: 'Order placed',
          detail:
            'The NestJS API computes tax server-side, creates the order and auto-confirms it with a kitchen ticket; the guest page shows the status timeline and ETA.',
        },
        {
          node: 'pg',
          edge: 'e-api-pg-write',
          title: 'Persisted',
          detail: 'Order, items, kitchen ticket and status are written through Prisma inside the tenant’s row-level security scope.',
        },
        {
          node: 'api',
          edge: 'e-pg-api',
          title: 'Confirmed',
          detail: 'The saved order is returned to the API for broadcasting.',
        },
        {
          node: 'rt',
          edge: 'e-api-rt',
          title: 'Event emitted',
          detail: 'The Socket.IO gateway publishes the new kitchen ticket / status change.',
        },
        {
          node: 'guest',
          edge: 'e-rt-guest',
          title: 'Live update',
          detail: 'The guest’s page updates live as the kitchen advances Queued → Preparing → Ready.',
        },
      ],
    },
    {
      id: 'payment-proof',
      name: 'Bill → payment → proof → verification',
      summary: 'Auth-free guest payment instructions, file upload of the proof photo and the cashier’s verification.',
      type: 'file-upload',
      steps: [
        { node: 'manage', title: 'Send the bill', detail: 'The cashier sends a payment request to the guest from POS.' },
        {
          node: 'api',
          edge: 'e-manage-api',
          title: 'Payment request created',
          detail: 'The request carries the amount, the configured account numbers and an idempotency key payreq-<id>.',
        },
        {
          node: 'guest',
          edge: 'e-api-guest',
          title: 'Pay your bill',
          detail: 'The guest’s phone shows the amount with the business’s Telebirr, CBE Birr, BOA and bank-transfer details.',
        },
        {
          node: 'pay',
          edge: 'e-api-pay',
          title: 'Off-platform transfer',
          detail:
            'The guest transfers the money into the business’s own account. The platform shows instructions; it never holds the funds.',
        },
        {
          node: 'mobile',
          title: 'Waiter photographs the proof',
          detail:
            'The waiter photographs the guest’s confirmation SMS / transaction; the image is downscaled and JPEG-compressed.',
        },
        {
          node: 'api',
          edge: 'e-mobile-api-upload',
          title: 'Proof uploaded',
          detail: 'The photo is uploaded to the API, which checks the image magic bytes and size.',
        },
        {
          node: 'proof',
          edge: 'e-api-proof',
          title: 'Proof stored',
          detail: 'The compressed photo is saved as the payment request’s proof document.',
        },
        {
          node: 'api',
          edge: 'e-proof-api',
          title: 'Served securely',
          detail: 'The proof is served no-store with authentication so only the right staff see it.',
        },
        {
          node: 'manage',
          edge: 'e-api-manage',
          title: 'Cashier verifies',
          detail:
            'The cashier sees (and enlarges) the photo on the bill in POS. Marking the money received records a verified payment with method + reference, issues a receipt, settles the bill and updates the proof-coverage KPI; a second receive is rejected with 409.',
        },
      ],
    },
    {
      id: 'offline-staff',
      name: 'Offline-first staff app & sync',
      summary: 'Room cache, queued actions pushed to the API, background event fan-out to guest screens.',
      type: 'sync',
      steps: [
        {
          node: 'mobile',
          title: 'Work offline',
          detail: 'The waiter works in AUREVIA MOBILE with an offline Room cache and queued non-financial transitions.',
        },
        {
          node: 'api',
          edge: 'e-mobile-api',
          title: 'Sync when online',
          detail: 'Queued actions are sent to /api/v1 with the staff session.',
        },
        {
          node: 'pg',
          edge: 'e-api-pg-write',
          title: 'Persisted',
          detail: 'Tenant-scoped writes run through Prisma with PostgreSQL row-level security.',
        },
        {
          node: 'api',
          edge: 'e-pg-api',
          title: 'Confirmed',
          detail: 'The updated state is returned to the API.',
        },
        {
          node: 'rt',
          edge: 'e-api-rt',
          title: 'Broadcast',
          detail: 'Socket.IO emits the order / kitchen state change.',
        },
        {
          node: 'guest',
          edge: 'e-rt-guest',
          title: 'Guest view updates',
          detail: 'The guest page reflects the change live (Queued → Preparing → Ready).',
        },
      ],
    },
  ],
  notes: [
    'AUREVIA MANAGE, MOBILE and GUEST only talk to AUREVIA API; the console proxies /api/v1 on the same origin so session cookies stay first-party.',
    'Money moves directly into the business’s Telebirr / CBE Birr / BOA / bank accounts — the platform records instructions, proof photos and verification, not the transfer itself.',
  ],
};
