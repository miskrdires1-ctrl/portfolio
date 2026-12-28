import type { ProjectArchitecture } from './types';

// Grounded in the aurevia-prototypes README: two standalone debug-signed Android APKs
// (HotelOrder v1.0, RobustaCoffee v1.0; com.hotelorder.app 0.1.0) kept as prototypes-v1.0
// release assets after the source tree was folded into the AUREVIA codebase.
export const aureviaPrototypesArchitecture: ProjectArchitecture = {
  title: 'AUREVIA prototypes — standalone Android menu & ordering apps',
  summary:
    'HotelOrder v1.0 and RobustaCoffee v1.0 are standalone, debug-signed Android prototypes with no backend: the menu and order state live on the device. They were superseded by AUREVIA MOBILE v1.1.0 and kept as GitHub release assets.',
  nodes: [
    {
      id: 'user',
      label: 'Prototype user',
      short: 'User',
      kind: 'actor',
      col: 0,
      row: 1,
      responsibility: 'A waiter or guest trying the hotel/restaurant or coffee-house menu and ordering flow.',
      tech: ['Android device (7.0+)'],
      inputs: ['App screens'],
      outputs: ['Browse menu, place an order'],
    },
    {
      id: 'app',
      label: 'HotelOrder / RobustaCoffee',
      short: 'Prototype App',
      kind: 'interface',
      col: 1,
      row: 1,
      responsibility:
        'Standalone Android menu and ordering app (package com.hotelorder.app, version 0.1.0): HotelOrder v1.0 (2026-12-15) and RobustaCoffee v1.0 (2026-12-16), a rebranded coffee-house variant. No network connection — the prototypes are self-contained.',
      tech: ['Android', 'Kotlin', 'Gradle', 'minSdk 24 · target 36'],
      inputs: ['User taps', 'On-device menu & order state'],
      outputs: ['Menu screens', 'Order confirmation (on device)'],
    },
    {
      id: 'local',
      label: 'On-device menu & order state',
      short: 'On-Device Data',
      kind: 'database',
      col: 2,
      row: 1,
      responsibility:
        'The prototypes are standalone: the menu and order state are held on the device with no backend or sync.',
      tech: ['In-app state'],
      inputs: ['Orders placed in the prototype'],
      outputs: ['Menu items', 'Current order'],
    },
    {
      id: 'releases',
      label: 'GitHub Releases (prototypes-v1.0)',
      short: 'GitHub Releases',
      kind: 'external',
      layer: 'external',
      col: 1,
      row: 0,
      responsibility:
        'Both debug-signed APKs are kept as release assets of the prototypes-v1.0 release; the source tree was folded into the AUREVIA codebase.',
      tech: ['GitHub Releases', 'Debug APK'],
      inputs: ['Prototype builds'],
      outputs: ['APK downloads'],
    },
  ],
  edges: [
    { id: 'e-releases-app', from: 'releases', to: 'app', type: 'file-download', label: 'debug-signed APK download' },
    { id: 'e-user-app', from: 'user', to: 'app', type: 'request', label: 'browse menu & place an order' },
    { id: 'e-app-user', from: 'app', to: 'user', type: 'response', label: 'menu & order confirmation' },
    { id: 'e-app-local-read', from: 'app', to: 'local', type: 'db-read', label: 'read menu' },
    { id: 'e-app-local-write', from: 'app', to: 'local', type: 'db-write', label: 'store order' },
    { id: 'e-local-app', from: 'local', to: 'app', type: 'response', label: 'menu & order state' },
  ],
  flows: [
    {
      id: 'install',
      name: 'Get the prototype APK',
      summary: 'Both debug-signed APKs are attached to the prototypes-v1.0 GitHub release.',
      type: 'file-download',
      steps: [
        {
          node: 'releases',
          title: 'Release assets',
          detail: 'HotelOrder v1.0 and RobustaCoffee v1.0 APKs are attached to the prototypes-v1.0 GitHub release.',
        },
        {
          node: 'app',
          edge: 'e-releases-app',
          title: 'Installed on Android',
          detail: 'The debug-signed APK installs on Android 7.0+ (minSdk 24, target SDK 36).',
        },
        { node: 'user', edge: 'e-app-user', title: 'Opened', detail: 'The prototype opens straight to its menu.' },
      ],
    },
    {
      id: 'order',
      name: 'Menu → order (entirely on the device)',
      summary: 'The prototypes are standalone: no backend calls exist in this app.',
      type: 'request',
      steps: [
        { node: 'user', title: 'Open the prototype', detail: 'The user opens HotelOrder or RobustaCoffee.' },
        { node: 'app', edge: 'e-user-app', title: 'Menu requested', detail: 'The app loads its menu from on-device data.' },
        { node: 'local', edge: 'e-app-local-read', title: 'Menu read', detail: 'Menu items are read from the app’s local state.' },
        { node: 'app', edge: 'e-local-app', title: 'Menu rendered', detail: 'The menu screens are displayed.' },
        { node: 'local', edge: 'e-app-local-write', title: 'Order stored', detail: 'The placed order is kept on the device.' },
        {
          node: 'user',
          edge: 'e-app-user',
          title: 'Order confirmed',
          detail:
            'The confirmation is shown on the device. These prototypes have no backend — the production successor, AUREVIA MOBILE v1.1.0, is wired to the live NestJS API.',
        },
      ],
    },
  ],
  notes: [
    'The prototypes are standalone debug-signed APKs with no backend connection; only the binaries are kept in this repository.',
    'Superseded by AUREVIA MOBILE v1.1.0 in the AUREVIA case study.',
  ],
};
