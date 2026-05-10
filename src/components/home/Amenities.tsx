'use client';

import { useEffect, useRef } from 'react';

const amenities = [
  {
    title: 'Outdoor Pool',
    desc: 'Relax in our open-air pool with panoramic Adriatic views.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="5" />
        <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42m12.72-12.72l1.42-1.42" />
      </svg>
    ),
  },
  {
    title: 'Private Beach',
    desc: 'Exclusive access to two private beaches — at the hotel and at Rana e Hedhun.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 11l19-9-9 19-2-8-8-2z" />
      </svg>
    ),
  },
  {
    title: 'Beach Bar',
    desc: "Cocktails and cold drinks steps from the water's edge.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
        <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
        <line x1="6" y1="1" x2="6" y2="4" />
        <line x1="10" y1="1" x2="10" y2="4" />
        <line x1="14" y1="1" x2="14" y2="4" />
      </svg>
    ),
  },
  {
    title: 'Half Board',
    desc: 'Breakfast and dinner included, with drinks alongside every meal.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    title: 'Free Parking',
    desc: 'Complimentary on-site parking for all guests.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1" y="3" width="15" height="13" rx="2" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: 'High-Speed Wi-Fi',
    desc: 'Fast internet throughout the resort, inside and out.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 12.55a11 11 0 0 1 14.08 0" />
        <path d="M1.42 9a16 16 0 0 1 21.16 0" />
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
        <circle cx="12" cy="20" r="1" />
      </svg>
    ),
  },
  {
    title: 'Room Service',
    desc: 'In-room dining so you never have to leave your comfort.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M20 9v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9" />
        <path d="M9 22V12h6v10M2 10.6L12 2l10 8.6" />
      </svg>
    ),
  },
  {
    title: 'Air Conditioning',
    desc: 'Climate-controlled rooms with balconies and private bathrooms.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      </svg>
    ),
  },
];

export default function Amenities() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('vis')),
      { threshold: 0.1 }
    );
    ref.current?.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="amenities"
      className="section-pad"
      style={{ background: 'var(--bg-section)' }}
      ref={ref}
    >
      <div className="section-inner">
        <div className="reveal" style={{ marginBottom: '3rem' }}>
          <p className="eyebrow">Facilities</p>
          <h2 className="section-title">
            Everything You Need,
            <br />
            <em>Nothing You Don&apos;t</em>
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1px',
            background: 'var(--border)',
          }}
          className="amen-grid"
        >
          {amenities.map((item, i) => (
            <AmenityItem key={item.title} item={item} delay={i % 4} />
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) { .amen-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media (max-width: 600px)  { .amen-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}

function AmenityItem({
  item,
  delay,
}: {
  item: { title: string; desc: string; icon: React.ReactNode };
  delay: number;
}) {
  return (
    <div
      className={`reveal${delay > 0 ? ` reveal-d${delay}` : ''} amen-item`}
      style={{
        background: 'var(--bg-section)',
        padding: '44px 28px',
        textAlign: 'center',
        transition: 'background .35s',
      }}
      onMouseEnter={e => ((e.currentTarget as HTMLDivElement).style.background = 'var(--bg-warm)')}
      onMouseLeave={e =>
        ((e.currentTarget as HTMLDivElement).style.background = 'var(--bg-section)')
      }
    >
      <div
        style={{
          width: 48,
          height: 48,
          margin: '0 auto 18px',
          border: '1px solid var(--border-active)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--sand)',
        }}
      >
        {item.icon}
      </div>
      <h3
        style={{
          fontFamily: 'var(--ff-display)',
          fontSize: '1.15rem',
          fontWeight: 400,
          color: 'var(--cream)',
          marginBottom: 8,
        }}
      >
        {item.title}
      </h3>
      <p
        style={{
          fontSize: '0.78rem',
          fontWeight: 300,
          lineHeight: 1.65,
          color: 'var(--text-muted)',
        }}
      >
        {item.desc}
      </p>
    </div>
  );
}
