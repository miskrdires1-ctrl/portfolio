import { ImageResponse } from 'next/og';

export const alt = 'miskrdires1-ctrl — full-stack portfolio: web systems, APIs and Android APKs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(150deg, #071426 0%, #0a1e3a 55%, #0c2a52 100%)',
          color: '#ffffff',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -120,
            top: -120,
            width: 460,
            height: 460,
            borderRadius: 9999,
            background: 'radial-gradient(circle, rgba(26,112,200,0.55) 0%, rgba(26,112,200,0) 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: -100,
            bottom: -140,
            width: 420,
            height: 420,
            borderRadius: 9999,
            background: 'radial-gradient(circle, rgba(15,157,108,0.35) 0%, rgba(15,157,108,0) 70%)',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #1a70c8, #0a447f)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 34,
              fontWeight: 700,
              color: '#ffffff',
            }}
          >
            M
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.3 }}>miskrdires1-ctrl</span>
            <span style={{ fontSize: 16, letterSpacing: 3, color: '#74a9e6', textTransform: 'uppercase' }}>Portfolio</span>
          </div>
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.07)',
              borderRadius: 999,
              padding: '10px 20px',
              fontSize: 18,
              color: '#d3e5f9',
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: 999, background: '#34d399' }} />
            Live apps · GitHub repos · APK library
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 980 }}>
          <span style={{ fontSize: 20, letterSpacing: 4, color: '#74a9e6', textTransform: 'uppercase' }}>Full-stack builder</span>
          <span style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            I design, build and ship complete software systems — web, API and Android.
          </span>
          <span style={{ fontSize: 24, color: 'rgba(255,255,255,0.7)' }}>
            School platforms · Hospitality ERP · Document intelligence · Real APK releases
          </span>
        </div>

        <div style={{ display: 'flex', gap: 14, fontSize: 20, color: '#d3e5f9' }}>
          {['Next.js', 'TypeScript', 'NestJS', 'Prisma', 'PostgreSQL', 'Kotlin', 'Tailwind CSS'].map((t) => (
            <div key={t} style={{ border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: '8px 18px' }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
