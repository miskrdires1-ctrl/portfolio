import type { ApkRow } from '@/components/site/apk-library';

export type AppDef = {
  slug: string;
  name: string;
  tagline: string;
  description: string[];
  highlights?: string[];
  match: (asset: ApkRow) => boolean;
  repoUrl: string;
  tech: string[];
  projectSlug?: string;
};

export const APP_DEFS: AppDef[] = [
  {
    slug: 'aurevia-mobile',
    name: 'AUREVIA Mobile',
    tagline: 'Staff app for the AUREVIA hotel & restaurant ERP — waiters, kitchen, cashiers and reception.',
    description: [
      'Android staff client for AUREVIA, the hotel and restaurant ERP also documented on this site. v1.1.0 is the current debug-signed staff build, wired to the AUREVIA API; v1.0.0 is the superseded early build from before the repository history was created.',
      'The staff app is role-gated: owner, manager, finance and platform-admin accounts stay on the web console, while floor staff work from the phone with an offline-first Room cache and server-verified payment proof capture.',
    ],
    highlights: [
      'Android staff client for AUREVIA — waiters, kitchen, cashiers and reception.',
      'Role-gated: owner, manager, finance and platform-admin accounts stay on the web console.',
      'Offline-first Room cache with server-verified payment proof capture.',
    ],
    match: (a) => a.packageName === 'com.aurevia.app',
    repoUrl: 'https://github.com/miskrdires1-ctrl/aurevia',
    tech: ['Kotlin', 'Jetpack Compose', 'Room', 'WorkManager', 'Android'],
    projectSlug: 'aurevia',
  },
  {
    slug: 'schoollink',
    name: 'SchoolLink',
    tagline: 'Android staff app for the SchoolLink school platform.',
    description: [
      'Android client for SchoolLink, the school platform whose admin console is also published here. Builds are delivered under the application ID com.schoollink.commbook, from v1.1.0 (versionCode 2, 17 Nov 2026) through v2.7.0 (versionCode 21, 2 Dec 2026).',
      'Every build produced in that window is listed below with its version code, build date, file size, SHA-256 checksum and download link. No build exists for v2.3.0 — versionCode 17 was skipped.',
    ],
    highlights: [
      'Android staff client for the SchoolLink school platform.',
      'Built under com.schoollink.commbook from v1.1.0 (17 Nov 2026) to v2.7.0 (2 Dec 2026).',
      'Every build lists its version code, build date, file size and SHA-256 checksum.',
    ],
    match: (a) => a.packageName === 'com.schoollink.commbook',
    repoUrl: 'https://github.com/miskrdires1-ctrl/school-apks/releases/tag/schoollink-v2.7.0',
    tech: ['Android', 'Kotlin', 'APK signing', 'GitHub Releases', 'SHA-256 checksums'],
    projectSlug: 'school-apks',
  },
  {
    slug: 'studentcore-warka',
    name: 'StudentCore / Warka Academy',
    tagline: 'QR attendance app for Warka Academy — the line that started as QR Attendance Manager.',
    description: [
      'QR attendance app built for Warka Academy. The earliest builds (September 2026) shipped as QR Attendance Manager under the labels SiliconLabs and StudentCore; from October 2026 the app is branded Warka and Warka Academy.',
      'Builds use the application ID com.example.qrattendancemanager (plus one debug-package variant) and progress from v1.0 (versionCode 1) to Warka v2.2.5 (versionCode 10).',
    ],
    highlights: [
      'QR attendance app built for Warka Academy.',
      'Started in September 2026 as QR Attendance Manager under SiliconLabs and StudentCore.',
      'Progresses from v1.0 (versionCode 1) to Warka v2.2.5 (versionCode 10).',
    ],
    match: (a) => a.packageName?.startsWith('com.example.qrattendancemanager') === true && !/^YMS/i.test(a.appName ?? ''),
    repoUrl: 'https://github.com/miskrdires1-ctrl/school-apks/releases',
    tech: ['Android', 'Kotlin', 'QR attendance', 'APK signing', 'SHA-256 checksums'],
    projectSlug: 'school-apks',
  },
  {
    slug: 'yms-academy',
    name: 'YMS Academy',
    tagline: 'QR attendance app for YMS Academy and its Kidane, Asrat and Tibebu campuses.',
    description: [
      'Attendance app for YMS Academy, delivered per campus with its own application ID so campuses install side by side: com.yms.academy (Asrat Campus), com.yms.academy.yms1 (Kidane Campus) and com.yms.academy.yms2 (Tibebu Campus).',
      'The line starts with the first build labelled “YMS Academy” (v2.2.1, 17 Oct 2026) and continues through the v2.8 delivery builds (versionCode 20) on 2 Dec 2026.',
    ],
    highlights: [
      'Attendance app for YMS Academy, delivered per campus so campuses install side by side.',
      'Three application IDs: com.yms.academy (Asrat), com.yms.academy.yms1 (Kidane) and com.yms.academy.yms2 (Tibebu).',
      'From the first YMS-labelled build v2.2.1 (17 Oct 2026) to the v2.8 builds (versionCode 20, 2 Dec 2026).',
    ],
    match: (a) => /^YMS/i.test(a.appName ?? '') || a.packageName?.startsWith('com.yms') === true,
    repoUrl: 'https://github.com/miskrdires1-ctrl/school-apks/releases/tag/yms-academy-v2.8',
    tech: ['Android', 'Kotlin', 'QR attendance', 'APK signing', 'SHA-256 checksums'],
    projectSlug: 'school-apks',
  },
  {
    slug: 'soa-campuses',
    name: 'SOA Campuses',
    tagline: 'Six per-branch attendance builds for the SOA campuses, each with its own application ID.',
    description: [
      'Per-branch v2.8 delivery builds (versionCode 23, 4 Dec 2026) for six SOA campuses: AWASH (com.soa.branch4), Balcha (com.soa.branch1), BISRAT (com.soa.branch5), GEJA (com.soa.branch3), MOLLA MARU (com.soa.branch2) and POLICE SOA (com.soa.branch6).',
      'Each branch carries its own application ID so campuses can install side by side.',
    ],
    highlights: [
      'Per-branch v2.8 builds (versionCode 23, 4 Dec 2026) for six SOA campuses.',
      'AWASH, Balcha, BISRAT, GEJA, MOLLA MARU and POLICE SOA.',
      'Each branch has its own application ID (com.soa.branch1–6) to install side by side.',
    ],
    match: (a) => a.packageName?.startsWith('com.soa.branch') === true,
    repoUrl: 'https://github.com/miskrdires1-ctrl/school-apks/releases/tag/soa-campuses-v2.8',
    tech: ['Android', 'Kotlin', 'QR attendance', 'APK signing', 'SHA-256 checksums'],
    projectSlug: 'school-apks',
  },
  {
    slug: 'sena-yerosen-academy',
    name: 'Sena Yerosen Academy',
    tagline: 'QR attendance app for Sena Yerosen Academy.',
    description: [
      'Attendance app delivery for Sena Yerosen Academy under the application ID com.senayerosen.academy. The published build is v2.8 (versionCode 20), built on 2 Dec 2026.',
    ],
    highlights: [
      'Attendance app for Sena Yerosen Academy under com.senayerosen.academy.',
      'Published build: v2.8 (versionCode 20), built on 2 Dec 2026.',
    ],
    match: (a) => a.packageName === 'com.senayerosen.academy',
    repoUrl: 'https://github.com/miskrdires1-ctrl/school-apks/releases/tag/soa-campuses-v2.8',
    tech: ['Android', 'Kotlin', 'QR attendance', 'APK signing', 'SHA-256 checksums'],
    projectSlug: 'school-apks',
  },
  {
    slug: 'hotelorder-prototypes',
    name: 'HotelOrder / Robusta Coffee',
    tagline: 'Early menu and ordering prototypes from December 2026, before the AUREVIA rebrand.',
    description: [
      'Two debug-signed Android prototypes built on 15–16 Dec 2026 under the application ID com.hotelorder.app: HotelOrder (a hotel/restaurant menu and order prototype) and Robusta Coffee (a coffee-house menu variant).',
      'They were superseded by AUREVIA Mobile and are kept here as the starting point of the product line.',
    ],
    highlights: [
      'HotelOrder — a hotel/restaurant menu and order prototype (15 Dec 2026).',
      'Robusta Coffee — a coffee-house menu variant (16 Dec 2026).',
      'Both superseded by AUREVIA Mobile.',
    ],
    match: (a) => a.packageName === 'com.hotelorder.app',
    repoUrl: 'https://github.com/miskrdires1-ctrl/aurevia-prototypes',
    tech: ['Android', 'Kotlin', 'Gradle', 'Debug APK'],
    projectSlug: 'aurevia-prototypes',
  },
];

export type AppBuild = ApkRow;

export type AppEntry = AppDef & {
  builds: AppBuild[];
  latest: AppBuild;
  latestDate: string | null;
  totalBytes: number;
  packages: string[];
  versions: string[];
};

function buildTime(a: ApkRow): number {
  return new Date(a.builtAt ?? a.publishedAt ?? 0).getTime();
}

function sortBuilds(a: ApkRow, b: ApkRow): number {
  if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
  const diff = buildTime(b) - buildTime(a);
  if (diff !== 0) return diff;
  return (b.versionCode ?? 0) - (a.versionCode ?? 0);
}

export function buildAppCatalog(apks: ApkRow[]): AppEntry[] {
  const claimed = new Set<string>();
  const entries: AppEntry[] = [];
  for (const def of APP_DEFS) {
    const builds = apks.filter((a) => {
      if (claimed.has(a.id)) return false;
      return def.match(a);
    });
    if (builds.length === 0) continue;
    for (const b of builds) claimed.add(b.id);
    builds.sort(sortBuilds);
    const latest = builds[0];
    const versions = Array.from(new Set(builds.map((b) => b.versionName).filter((v): v is string => Boolean(v))));
    const packages = Array.from(new Set(builds.map((b) => b.packageName).filter((p): p is string => Boolean(p))));
    entries.push({
      ...def,
      builds,
      latest,
      latestDate: latest.builtAt ?? latest.publishedAt,
      totalBytes: builds.reduce((n, b) => n + b.size, 0),
      packages,
      versions,
    });
  }
  return entries.sort((a, b) => new Date(b.latestDate ?? 0).getTime() - new Date(a.latestDate ?? 0).getTime());
}

export function getAppBySlug(apks: ApkRow[], slug: string): AppEntry | null {
  return buildAppCatalog(apks).find((a) => a.slug === slug) ?? null;
}
