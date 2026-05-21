'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';

interface RoomsProps {
  onBookNow: () => void;
  minPricePerPerson?: number;
}

const rooms = [
  {
    name: 'Deluxe Suite',
    tag: 'Most Popular',
    desc: 'Our most spacious room, comfortably accommodating up to 4 guests with a private bathroom, balcony, and air conditioning.',
    features: ['A/C', 'Private Bathroom', 'Balcony', 'Room Service'],
    maxGuests: 4,
    img: 'https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/room-deluxe-suite.jpg',
    imgAlt: 'Deluxe Suite interior at Tanushaj Beach Resort — spacious room for 4 guests with balcony, Shëngjin Albania',
    delay: '',
  },
  {
    name: 'Standard Suite',
    tag: 'Sea View',
    desc: 'A comfortable suite for up to 2 guests with private bathroom, balcony, and air conditioning.',
    features: ['A/C', 'Private Bathroom', 'Balcony', 'Wardrobe'],
    maxGuests: 2,
    img: 'https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/room-standard-suite.jpg',
    imgAlt: 'Standard Suite with sea view at Tanushaj Beach Resort — double room with balcony, Shëngjin Albania',
    delay: 'reveal-d1',
  },
  {
    name: 'Standard Double Room',
    tag: 'Classic',
    desc: 'A well-appointed room for up to 2 guests with private bathroom, balcony, and air conditioning.',
    features: ['A/C', 'Private Bathroom', 'Balcony', 'Wardrobe'],
    maxGuests: 2,
    img: 'https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/room-standard-double.jpg',
    imgAlt: 'Standard Double Room at Tanushaj Beach Resort — classic double room with private bathroom, Shëngjin Albania',
    delay: 'reveal-d2',
  },
  {
    name: 'Triple Room',
    tag: 'Family',
    desc: 'Ideal for families or groups of 3, with private bathroom, balcony, and air conditioning.',
    features: ['A/C', 'Private Bathroom', 'Balcony', 'Room Service'],
    maxGuests: 3,
    img: 'https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/room-triple.jpg',
    imgAlt: 'Triple Room at Tanushaj Beach Resort — family room for 3 guests with balcony, Shëngjin Albania',
    delay: 'reveal-d3',
  },
];

export default function Rooms({ onBookNow, minPricePerPerson }: RoomsProps) {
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
      id="rooms"
      className="section-pad"
      style={{ background: 'var(--bg-deep)' }}
      ref={ref}
    >
      <div className="section-inner">
        <div className="reveal" style={{ marginBottom: '2rem' }}>
          <p className="eyebrow">Accommodation</p>
          <h2 className="section-title">
            Our Rooms
            <br />
            <em>&amp; Suites</em>
          </h2>
          {minPricePerPerson != null && minPricePerPerson > 0 && (
            <p style={{ fontSize: '.8rem', color: 'var(--text-muted)', marginTop: '.75rem', fontWeight: 300 }}>
              from <strong style={{ color: 'var(--sand)' }}>€{minPricePerPerson}</strong> per person · per night
            </p>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 24,
          }}
          className="rooms-grid"
        >
          {rooms.map(room => (
            <RoomCard key={room.name} room={room} onBookNow={onBookNow} />
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) { .rooms-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}

function RoomCard({
  room,
  onBookNow,
}: {
  room: (typeof rooms)[0];
  onBookNow: () => void;
}) {
  return (
    <div
      className={`reveal ${room.delay} room-card-item`}
      style={{
        background: 'var(--bg-warm)',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        transition: 'border-color .4s, transform .4s',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = 'var(--border-active)';
        el.style.transform = 'translateY(-4px)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = 'var(--border)';
        el.style.transform = 'translateY(0)';
      }}
    >
      {/* Thumbnail */}
      <div
        style={{ height: 280, overflow: 'hidden', position: 'relative' }}
        className="room-thumb-wrap"
      >
        <Image
          src={room.img}
          alt={room.imgAlt}
          fill
          style={{ objectFit: 'cover', transition: 'transform .6s var(--ease)' }}
          className="room-thumb-img"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(12,11,9,.5) 0%, transparent 50%)',
          }}
        />
      </div>

      {/* Body */}
      <div style={{ padding: '24px 28px 28px' }}>
        <p
          style={{
            fontSize: '0.55rem',
            fontWeight: 400,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--sand)',
            marginBottom: 10,
          }}
        >
          {room.tag}
        </p>
        <h3
          style={{
            fontFamily: 'var(--ff-display)',
            fontSize: '1.5rem',
            fontWeight: 400,
            color: 'var(--cream)',
            marginBottom: 10,
          }}
        >
          {room.name}
        </h3>
        <p
          style={{
            fontSize: '0.82rem',
            fontWeight: 300,
            lineHeight: 1.75,
            color: 'var(--text-muted)',
            marginBottom: 18,
          }}
        >
          {room.desc}
        </p>

        {/* Feature tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 22 }}>
          {room.features.map(f => (
            <span
              key={f}
              style={{
                fontSize: '0.62rem',
                fontWeight: 300,
                letterSpacing: '0.05em',
                background: 'var(--bg-card)',
                color: 'var(--text-muted)',
                padding: '4px 12px',
              }}
            >
              {f}
            </span>
          ))}
        </div>

        {/* Footer row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 18,
            borderTop: '1px solid var(--border)',
          }}
        >
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 300,
              color: 'var(--text-dim)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            </svg>
            Up to {room.maxGuests} guests
          </div>
          <button onClick={onBookNow} className="btn-res-card">
            <span>Reserve</span>
          </button>
        </div>
      </div>

      <style>{`
        .btn-res-card {
          background: transparent;
          color: var(--sand);
          border: 1px solid var(--border-active);
          font-family: var(--ff-body);
          font-size: 0.58rem;
          font-weight: 400;
          letter-spacing: .22em;
          text-transform: uppercase;
          padding: 10px 22px;
          cursor: pointer;
          transition: all .4s var(--ease);
          position: relative;
          overflow: hidden;
        }
        .btn-res-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: var(--sand);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform .4s var(--ease);
        }
        .btn-res-card:hover::before { transform: scaleX(1); }
        .btn-res-card:hover { color: var(--bg-deep); }
        .btn-res-card span { position: relative; z-index: 1; }
        .room-card-item:hover .room-thumb-img { transform: scale(1.06); }
      `}</style>
    </div>
  );
}
