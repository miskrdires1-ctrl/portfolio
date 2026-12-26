import { ImageResponse } from 'next/og';

export const alt = 'Miskr Dires — Full-Stack Software Developer. Web platforms, Android applications and integrated digital systems.';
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
          background: '#17191C',
          color: '#F3F1EC',
          position: 'relative',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -160,
            top: -160,
            width: 560,
            height: 560,
            borderRadius: 9999,
            background: 'radial-gradient(circle, rgba(83, 107, 145, 0.45) 0%, rgba(83, 107, 145, 0) 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 72,
            width: 1,
            background: 'rgba(243, 241, 236, 0.08)',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 10, height: 10, borderRadius: 999, background: '#9DB2D0' }} />
          <span style={{ fontSize: 16, letterSpacing: 4, color: '#A6A9AD', textTransform: 'uppercase' }}>Miskr Dires — Software Developer</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 940 }}>
          <span style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.06, letterSpacing: -2.4 }}>I build software that solves real problems.</span>
          <span style={{ fontSize: 25, lineHeight: 1.45, color: '#A6A9AD' }}>
            Full-Stack Software Developer building web platforms, Android applications and integrated digital systems — from database architecture to production
            deployment.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 19 }}>
          <span style={{ color: '#F3F1EC', fontWeight: 600 }}>Student Bridge</span>
          <span style={{ color: '#536B91' }}>/</span>
          <span style={{ color: '#F3F1EC', fontWeight: 600 }}>SchoolLink</span>
          <span style={{ color: '#536B91' }}>/</span>
          <span style={{ color: '#F3F1EC', fontWeight: 600 }}>AUREVIA</span>
          <span style={{ marginLeft: 'auto', color: '#9DB2D0', letterSpacing: 1 }}>portfolio</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
