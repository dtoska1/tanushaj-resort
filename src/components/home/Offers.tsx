'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';

const offers = [
  {
    img: 'https://tanushaj-beachresort.com/wp-content/uploads/2025/05/499863075_588416040945160_3698134403500410646_n.jpg',
    date: 'May 2025',
    title: 'Special Offer for UNUM Festival',
    delay: '',
  },
  {
    img: 'https://tanushaj-beachresort.com/wp-content/uploads/2025/05/494919068_574165025703595_7313499576792011435_n.jpg',
    date: 'May 2025',
    title: '4 Days for the Soul — Spring Escape',
    delay: 'reveal-d1',
  },
  {
    img: 'https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DJI_0178-scaled.jpg',
    date: 'Summer 2025',
    title: 'Early Summer — Best Available Rate',
    delay: 'reveal-d2',
  },
];

export default function Offers() {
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
      id="offers"
      className="section-pad"
      style={{ background: 'var(--bg-section)' }}
      ref={ref}
    >
      <div className="section-inner">
        <div className="reveal" style={{ marginBottom: '2.5rem' }}>
          <p className="eyebrow">Special Offers</p>
          <h2 className="section-title">
            Latest <em>Promotions</em>
          </h2>
        </div>

        <div
          style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}
          className="offers-grid"
        >
          {offers.map(offer => (
            <div
              key={offer.title}
              className={`reveal ${offer.delay}`}
              style={{ position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
            >
              <div style={{ position: 'relative', height: 300 }} className="offer-img-wrap">
                <Image
                  src={offer.img}
                  alt={offer.title}
                  fill
                  style={{ objectFit: 'cover', transition: 'transform .6s var(--ease)' }}
                  className="offer-img"
                  sizes="(max-width: 1024px) 100vw, 33vw"
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(to top, rgba(12,11,9,.88) 0%, rgba(12,11,9,.25) 55%, transparent 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '24px 24px 28px',
                  }}
                >
                  <p
                    style={{
                      fontSize: '0.55rem',
                      letterSpacing: '0.2em',
                      textTransform: 'uppercase',
                      color: 'var(--sand)',
                      marginBottom: 6,
                    }}
                  >
                    {offer.date}
                  </p>
                  <h3
                    style={{
                      fontFamily: 'var(--ff-display)',
                      fontSize: '1.25rem',
                      fontWeight: 400,
                      color: 'var(--cream)',
                      lineHeight: 1.3,
                      marginBottom: 8,
                    }}
                  >
                    {offer.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.55rem',
                      letterSpacing: '0.2em',
                      textTransform: 'uppercase',
                      color: 'var(--text-dim)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    Discover More →
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .offer-img-wrap:hover .offer-img { transform: scale(1.06); }
        @media (max-width: 1024px) { .offers-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
