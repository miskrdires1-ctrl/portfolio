import { ImageResponse } from 'next/og';

export const alt = 'Miskr Dires — Full-Stack Software Developer: web systems, APIs and Android APKs';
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
          background: 'linear-gradient(160deg, #050a08 0%, #040807 55%, #07110e 100%)',
          color: '#f1f7f4',
          position: 'relative',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -140,
            top: -140,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: 'radial-gradient(circle, rgba(61,220,151,0.38) 0%, rgba(61,220,151,0) 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: -120,
            bottom: -160,
            width: 460,
            height: 460,
            borderRadius: 9999,
            background: 'radial-gradient(circle, rgba(45,212,191,0.22) 0%, rgba(45,212,191,0) 70%)',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #86f3bd, #1fbf7a)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 800,
              color: '#07110e',
            }}
          >
            MD
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.3 }}>Miskr Dires</span>
            <span style={{ fontSize: 15, letterSpacing: 3, color: '#3ddc97', textTransform: 'uppercase' }}>Full-Stack Software Developer</span>
          </div>
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              border: '1px solid rgba(61,220,151,0.35)',
              background: 'rgba(61,220,151,0.1)',
              borderRadius: 999,
              padding: '10px 20px',
              fontSize: 18,
              color: '#b9f3d9',
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: 999, background: '#3ddc97' }} />
            Available for new opportunities
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 980 }}>
          <span style={{ fontSize: 20, letterSpacing: 5, color: '#3ddc97', textTransform: 'uppercase' }}>Code · Build · Innovate</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, fontSize: 56, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }}>
            <span>Turning ideas into</span>
            <span style={{ color: '#3ddc97' }}>powerful solutions</span>
          </div>
          <span style={{ fontSize: 24, color: 'rgba(241,247,244,0.74)' }}>
            Web applications · Android APKs · APIs and cloud systems
          </span>
        </div>

        <div style={{ display: 'flex', gap: 14, fontSize: 20, color: '#b9f3d9' }}>
          {['Next.js', 'TypeScript', 'NestJS', 'Prisma', 'PostgreSQL', 'Kotlin', 'Tailwind CSS'].map((t) => (
            <div key={t} style={{ border: '1px solid rgba(61,220,151,0.25)', background: 'rgba(61,220,151,0.07)', borderRadius: 12, padding: '8px 18px' }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
