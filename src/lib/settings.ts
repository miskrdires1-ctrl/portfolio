import 'server-only';
import { prisma } from './prisma';

export const SETTING_DEFAULTS = {
  site_title: 'Miskr Dires — Full-Stack Software Developer',
  site_tagline: 'Full-Stack Software Developer building web platforms, Android applications and integrated digital systems — from database architecture to production deployment.',
  display_name: 'Miskr Dires',
  role_title: 'Full-Stack Software Developer',
  contact_email: 'miskrdires11@gmail.com',
  phone: '+251 97 221 5560',
  github_username: process.env.GITHUB_USERNAME || 'miskrdires1-ctrl',
  location: 'Addis Ababa, Ethiopia',
  availability: 'Available for new opportunities',
  linkedin_url: 'https://linkedin.com/in/miskr-dires-17290031a',
  twitter_url: '',
  telegram_url: '',
  youtube_url: '',
  cv_url: '',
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

/** Where the "Download CV" buttons point: an admin-provided link, or the generated PDF. */
export function cvHref(settings: Pick<SiteSettings, 'cv_url'>): string {
  return settings.cv_url || '/api/cv';
}
