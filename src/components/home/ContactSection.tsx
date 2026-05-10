'use client';

import { useEffect, useRef } from 'react';

export default function ContactSection() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('vis')),
      { threshold: 0.1 }
    );
    ref.current?.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const contactDetails = [
    {
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      ),
      label: 'Address',
      value: 'Kune KM 1, Shëngjin,\nAlbania, 4503',
      href: 'https://maps.app.goo.gl/7LVfAycYjRTzprzD7',
    },
    {
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.14 9.81a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.05 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21 16.92z" />
        </svg>
      ),
      label: 'Phone',
      value: '+355 69 707 7775',
      href: 'tel:+355697077775',
    },
    {
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      ),
      label: 'Email',
      value: 'tanushaj2@tanushaj-beachresort.com',
      href: 'mailto:tanushaj2@tanushaj-beachresort.com',
    },
  ];

  return (
    <section
      id="contact"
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
            alignItems: 'start',
          }}
          className="contact-grid"
        >
          {/* Left: Contact info */}
          <div className="reveal">
            <p className="eyebrow">Find Us</p>
            <h2 className="section-title">
              Get in <em>Touch</em>
            </h2>

            {contactDetails.map(detail => (
              <div
                key={detail.label}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    border: '1px solid var(--border-active)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--sand)',
                    flexShrink: 0,
                  }}
                >
                  {detail.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '0.55rem',
                      fontWeight: 400,
                      letterSpacing: '0.2em',
                      textTransform: 'uppercase',
                      color: 'var(--text-dim)',
                      marginBottom: 4,
                    }}
                  >
                    {detail.label}
                  </div>
                  <div
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 300,
                      color: 'var(--cream)',
                      lineHeight: 1.5,
                    }}
                  >
                    <a
                      href={detail.href}
                      target={detail.href.startsWith('http') ? '_blank' : undefined}
                      rel={detail.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      style={{
                        color: 'inherit',
                        textDecoration: 'none',
                        transition: 'color .2s',
                        whiteSpace: 'pre-line',
                      }}
                      onMouseEnter={e =>
                        ((e.target as HTMLAnchorElement).style.color = 'var(--sand)')
                      }
                      onMouseLeave={e =>
                        ((e.target as HTMLAnchorElement).style.color = 'var(--cream)')
                      }
                    >
                      {detail.value}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Location card */}
          <div className="reveal reveal-d1">
            <div
              style={{
                background: 'var(--bg-warm)',
                border: '1px solid var(--border)',
                overflow: 'hidden',
              }}
            >
              {/* SVG Map */}
              <div style={{ borderBottom: '1px solid var(--border)' }}>
                <svg viewBox="0 0 600 360" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <rect width="600" height="360" fill="#141210" />
                  {/* Adriatic Sea */}
                  <path d="M0 0 L190 0 L178 50 L168 110 L158 170 L148 230 L140 290 L135 360 L0 360 Z" fill="#1a2530" />
                  <text x="55" y="185" fill="#2a4050" fontFamily="Georgia, serif" fontSize="16" fontStyle="italic" transform="rotate(-80 55 185)">Adriatic Sea</text>
                  {/* Coastline */}
                  <path d="M190 0 L178 50 L168 110 L158 170 L148 230 L140 290 L135 360" fill="none" stroke="#2a3a30" strokeWidth="1.5" opacity=".5" />
                  <path d="M190 0 L178 50 L168 110 L158 170 L148 230 L140 290 L135 360 L148 360 L152 290 L160 230 L172 170 L182 110 L192 50 L205 0 Z" fill="#1e1c18" opacity=".5" />
                  {/* Main road */}
                  <path d="M340 0 L330 40 L315 90 L295 150 L270 220 L250 290 L240 360" fill="none" stroke="#3a3528" strokeWidth="2.5" />
                  <path d="M340 0 L330 40 L315 90 L295 150 L270 220 L250 290 L240 360" fill="none" stroke="#4a4538" strokeWidth="1" strokeDasharray="8 5" />
                  {/* Side roads */}
                  <path d="M295 150 L400 130 L520 120" fill="none" stroke="#2a2620" strokeWidth="1.2" />
                  <path d="M270 220 L370 200 L500 185" fill="none" stroke="#2a2620" strokeWidth="1.2" />
                  {/* Nature area */}
                  <ellipse cx="195" cy="320" rx="40" ry="35" fill="#1a2218" opacity=".4" />
                  <text x="178" y="335" fill="#2a3a28" fontFamily="system-ui, sans-serif" fontSize="7" letterSpacing="1.2">KUNE-VAIN</text>
                  {/* Shëngjin marker */}
                  <circle cx="295" cy="150" r="2.5" fill="#5a5347" />
                  <text x="305" y="146" fill="#8a8070" fontFamily="system-ui, sans-serif" fontSize="11" fontWeight="400" letterSpacing="2">SHËNGJIN</text>
                  <text x="305" y="159" fill="#5a5347" fontFamily="system-ui, sans-serif" fontSize="7.5" letterSpacing="1">Town Centre</text>
                  {/* Port */}
                  <circle cx="220" cy="90" r="2" fill="#5a5347" />
                  <text x="228" y="94" fill="#5a5347" fontFamily="system-ui, sans-serif" fontSize="7.5" letterSpacing="1">Port</text>
                  {/* Beach label */}
                  <text x="175" y="168" fill="#5a5347" fontFamily="system-ui, sans-serif" fontSize="7" letterSpacing="1">Ylberi Beach</text>
                  {/* Direction labels */}
                  <text x="410" y="270" fill="#3a3528" fontFamily="system-ui, sans-serif" fontSize="8" letterSpacing="1.5">→ LEZHË 6km</text>
                  <text x="430" y="135" fill="#3a3528" fontFamily="system-ui, sans-serif" fontSize="8" letterSpacing="1.5">→ TIRANA 100km</text>
                  {/* Resort pin */}
                  <circle cx="215" cy="210" r="5" fill="#c4a97d" />
                  <circle cx="215" cy="210" r="2.5" fill="#0c0b09" />
                  <circle cx="215" cy="210" r="8" fill="rgba(196,169,125,0.2)" className="pin-pulse" />
                  <text x="225" y="208" fill="#c4a97d" fontFamily="system-ui, sans-serif" fontSize="9" fontWeight="500" letterSpacing="1">TANUSHAJ</text>
                  <text x="225" y="220" fill="#8a8070" fontFamily="system-ui, sans-serif" fontSize="7" letterSpacing="0.8">Beach Resort</text>
                </svg>
              </div>

              {/* Routes */}
              <div style={{ padding: '1.4rem 1.6rem' }}>
                {[
                  {
                    icon: '✈',
                    label: 'From Tirana Airport',
                    time: '~55 min',
                    dist: '50 km',
                  },
                  {
                    icon: '🚗',
                    label: 'From Shëngjin Centre',
                    time: '~2 min',
                    dist: '1 km',
                  },
                  {
                    icon: '🚌',
                    label: 'From Lezhë',
                    time: '~20 min',
                    dist: '6 km',
                  },
                ].map((route, i, arr) => (
                  <div
                    key={route.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '.75rem 0',
                      borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--sand)',
                        flexShrink: 0,
                        fontSize: '0.9rem',
                      }}
                    >
                      {route.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '0.78rem', fontWeight: 300, color: 'var(--text-muted)' }}>
                        {route.label}
                      </p>
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--ff-display)',
                        fontSize: '1rem',
                        color: 'var(--cream)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {route.time}
                    </span>
                    <span
                      style={{
                        fontSize: '0.6rem',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        background: 'rgba(196,169,125,.1)',
                        color: 'var(--sand)',
                        padding: '2px 8px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {route.dist}
                    </span>
                  </div>
                ))}

                <a
                  href="https://maps.app.goo.gl/7LVfAycYjRTzprzD7"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.7rem',
                    marginTop: '1rem',
                    padding: '.8rem 1.6rem',
                    background: 'transparent',
                    border: '1px solid var(--border-active)',
                    color: 'var(--sand)',
                    fontFamily: 'var(--ff-body)',
                    fontSize: '.6rem',
                    fontWeight: 400,
                    letterSpacing: '.25em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                    transition: 'all .4s var(--ease)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  className="btn-fill-sand"
                >
                  <span>Get Directions</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ position: 'relative', zIndex: 1 }}>
                    <polygon points="3 11 22 2 13 21 11 13 3 11" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pinPulse {
          0%, 100% { opacity: 1; r: 8; }
          50%       { opacity: .4; r: 14; }
        }
        .pin-pulse { animation: pinPulse 2.5s ease-in-out infinite; }
        @media (max-width: 1024px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
