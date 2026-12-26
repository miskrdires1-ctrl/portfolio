export const siteUrl = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001').replace(/\/$/, '');

export function absoluteUrl(path = '/'): string {
  return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

export const ogImage = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'Miskr Dires — Full-Stack Software Developer. Web platforms, Android applications and integrated digital systems.',
};
