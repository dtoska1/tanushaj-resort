'use client';

import { useEffect, useRef } from 'react';

export default function About() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('vis');
          }
        });
      },
      { threshold: 0.15 }
    );
    ref.current?.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="about"
      className="section-pad"
      style={{ background: 'var(--bg-deep)' }}
      ref={ref}
    >
      <div className="section-inner">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 80,
            alignItems: 'center',
          }}
          className="about-grid"
        >
          {/* Visual */}
          <div
            className="reveal"
            style={{ position: 'relative', height: 520 }}
          >
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                width: '80%',
                height: '80%',
                background:
                  "url('https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/about-main.jpg') center/cover",
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                width: '48%',
                height: '48%',
                background:
                  "url('https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/facilities-collage.png') center/cover",
                border: '5px solid var(--bg-deep)',
              }}
            />
          </div>

          {/* Text */}
          <div className="about-text reveal reveal-d1">
            <p className="eyebrow">Our Story</p>
            <h2 className="section-title">
              Where the Adriatic
              <br />
              <em>Feels Like Home</em>
            </h2>
            <p
              style={{
                fontSize: '0.92rem',
                fontWeight: 300,
                lineHeight: 1.9,
                color: 'var(--text-muted)',
                marginBottom: '1rem',
              }}
            >
              Located on the pristine shores of Shëngjin, just 1 km from the centre, Tanushaj
              Beach Resort is a place where modern comfort meets the warmth of Albanian
              hospitality. Every corner is designed to let you unwind completely.
            </p>
            <p
              style={{
                fontSize: '0.92rem',
                fontWeight: 300,
                lineHeight: 1.9,
                color: 'var(--text-muted)',
                marginBottom: '1rem',
              }}
            >
              Whether you&apos;re soaking up the sun at our pool, dining with a sea view, or
              exploring the natural and cultural wonders of northern Albania — we make every stay
              unforgettable.
            </p>
            <a
              href="#rooms"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                fontSize: '0.62rem',
                fontWeight: 400,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: 'var(--sand)',
                textDecoration: 'none',
                marginTop: '1.2rem',
                transition: 'gap .3s',
              }}
              className="link-arr"
            >
              Explore Rooms
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .about-grid { grid-template-columns: 1fr !important; }
          .about-grid > div:first-child { height: 300px !important; }
        }
        .link-arr::after { content: '→'; font-size: 0.85rem; margin-left: 6px; transition: margin-left .3s; }
        .link-arr:hover::after { margin-left: 12px; }
      `}</style>
    </section>
  );
}
