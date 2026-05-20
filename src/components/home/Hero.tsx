'use client';

interface HeroProps {
  onBookNow: () => void;
}

export default function Hero({ onBookNow }: HeroProps) {
  return (
    <section
      style={{
        position: 'relative',
        height: '100vh',
        minHeight: 700,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Background */}
      <div
        role="img"
        aria-label="Aerial view of Tanushaj Beach Resort and private beach on the Adriatic coast, Shëngjin Albania"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            "url('https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DJI_0178-scaled.jpg') center/cover no-repeat",
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(170deg, rgba(12,11,9,.78) 0%, rgba(12,11,9,.5) 40%, rgba(12,11,9,.68) 100%)',
        }}
      />

      {/* Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          padding: '0 24px',
          animation: 'heroFadeUp 1.4s var(--ease) both',
        }}
      >
        <h1
          style={{
            fontSize: '0.68rem',
            fontWeight: 400,
            letterSpacing: '0.35em',
            textTransform: 'uppercase',
            color: 'var(--sand)',
            marginBottom: '1.5rem',
            opacity: 0.8,
          }}
        >
          Tanushaj Beach Resort — 4-Star Hotel in Shëngjin, Albania
        </h1>
        <p
          style={{
            fontFamily: 'var(--ff-display)',
            fontSize: 'clamp(3rem, 7vw, 5.5rem)',
            fontWeight: 300,
            color: 'var(--cream)',
            lineHeight: 1.08,
            marginBottom: '0.5rem',
          }}
        >
          Sun, Sea
          <br />
          <em style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>&amp; Serenity</em>
        </p>
        <p
          style={{
            fontFamily: 'var(--ff-display)',
            fontStyle: 'italic',
            fontSize: 'clamp(0.95rem, 2vw, 1.25rem)',
            fontWeight: 300,
            color: 'var(--text-muted)',
            marginBottom: '3.5rem',
          }}
        >
          Your perfect escape on the Adriatic coast
        </p>
        <button
          onClick={onBookNow}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '1rem',
            fontFamily: 'var(--ff-body)',
            fontSize: '0.68rem',
            fontWeight: 400,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: 'var(--sand)',
            background: 'transparent',
            border: '1px solid var(--border-active)',
            padding: '1.1rem 3rem',
            cursor: 'pointer',
            position: 'relative',
            overflow: 'hidden',
            transition: 'color .5s var(--ease)',
          }}
          className="hero-cta-btn"
        >
          <span style={{ position: 'relative', zIndex: 1 }}>Reserve Your Stay</span>
        </button>
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: 36,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 2,
          color: 'var(--text-dim)',
          fontSize: '0.55rem',
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
        className="hero-scroll-ind"
      >
        Scroll
      </div>

      <style>{`
        @keyframes heroFadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes heroBob {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50%       { transform: translateX(-50%) translateY(6px); }
        }
        .hero-scroll-ind { animation: heroBob 2.6s ease-in-out infinite; }
        .hero-scroll-ind::after {
          content: '';
          width: 1px;
          height: 40px;
          background: linear-gradient(to bottom, var(--text-dim), transparent);
        }
        .hero-cta-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: var(--sand);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform .5s var(--ease);
        }
        .hero-cta-btn:hover::before { transform: scaleX(1); }
        .hero-cta-btn:hover { color: var(--bg-deep); }
      `}</style>
    </section>
  );
}
