import 'server-only';
import { prisma } from './prisma';

export const SETTING_DEFAULTS = {
  site_title: 'miskrdires1-ctrl — Portfolio',
  site_tagline: 'Builder of school, hospitality and business software — web apps, APIs and Android APKs.',
  contact_email: '',
  github_username: process.env.GITHUB_USERNAME || 'miskrdires1-ctrl',
  location: '',
  availability: 'Open to new projects',
  linkedin_url: '',
  twitter_url: '',
  contact_intro:
    'Have a system to build, an APK to ship or an integration to fix? Send a message — every note lands in the admin inbox.',
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type SiteSettings = Record<SettingKey, string>;

export async function getSettings(): Promise<SiteSettings> {
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = { ...SETTING_DEFAULTS } as Record<string, string>;
    for (const row of rows) {
      if (row.key in SETTING_DEFAULTS) map[row.key] = row.value;
    }
    return map as SiteSettings;
  } catch {
    return { ...SETTING_DEFAULTS };
  }
}

export async function setSetting(key: SettingKey, value: string): Promise<void> {
  await prisma.siteSetting.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
}
