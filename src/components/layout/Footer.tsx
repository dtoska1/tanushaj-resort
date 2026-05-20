'use client';

import Image from 'next/image';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        background: 'var(--bg-section)',
        padding: '70px 60px 36px',
        borderTop: '1px solid var(--border)',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto 48px',
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr',
          gap: 56,
        }}
        className="footer-grid"
      >
        {/* Brand */}
        <div>
          <Image
            src="https://tanushaj-beachresort.com/wp-content/uploads/2025/05/Logo-Tanshaj-_1-e1746532169725.png"
            alt="Tanushaj Beach Resort"
            width={160}
            height={48}
            style={{
              height: 48,
              width: 'auto',
              filter: 'brightness(0) invert(1)',
              marginBottom: 16,
              display: 'block',
            }}
          />
          <p
            style={{
              fontSize: '0.78rem',
              fontWeight: 300,
              lineHeight: 1.8,
              color: 'var(--text-dim)',
              maxWidth: 270,
              marginBottom: 22,
            }}
          >
            A 4-star beach resort on the Adriatic coast of northern Albania. Sun, sea, and Albanian
            hospitality — all in one place.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              {
                label: 'Facebook',
                href: 'https://www.facebook.com/tanushajbeachresort',
                icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                ),
              },
              {
                label: 'Instagram',
                href: 'https://www.instagram.com/tanushajbeachresort?igsh=MXdoamRtbGVoYWo3aQ==',
                icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                  </svg>
                ),
              },
            ].map(s => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                style={{
                  width: 34,
                  height: 34,
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-dim)',
                  textDecoration: 'none',
                  transition: 'all .3s',
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.borderColor = 'var(--sand)';
                  el.style.color = 'var(--sand)';
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.borderColor = 'var(--border)';
                  el.style.color = 'var(--text-dim)';
                }}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <FooterCol
          title="Explore"
          links={[
            { label: 'About Us', href: '/about', sectionId: 'about' },
            { label: 'Facilities', href: '/facilities', sectionId: 'amenities' },
            { label: 'Rooms & Suites', href: '/rooms', sectionId: 'rooms' },
            { label: 'Special Offers', href: '/offers', sectionId: 'offers' },
            { label: 'Contact', href: '/contact', sectionId: 'contact' },
            { label: 'FAQ', href: '/faq', sectionId: 'faq' },
          ]}
        />

        {/* Info */}
        <FooterCol
          title="Information"
          links={[
            { label: 'Reservation Policy', href: '/contact', sectionId: 'contact' },
            { label: 'Cancellation Policy', href: '/contact', sectionId: 'contact' },
            { label: 'Getting Here', href: '/contact', sectionId: 'contact' },
            { label: 'Activities Nearby', href: '/facilities', sectionId: 'amenities' },
          ]}
        />

        {/* Contact */}
        <div>
          <h4
            style={{
              fontSize: '0.55rem',
              fontWeight: 400,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'var(--sand)',
              marginBottom: 20,
            }}
          >
            Contact
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {[
              {
                label: 'Kune KM 1, Shëngjin, Albania',
                href: 'https://maps.app.goo.gl/7LVfAycYjRTzprzD7',
              },
              { label: '+355 69 707 7775', href: 'tel:+355697077775' },
              {
                label: 'reception@tanushajresort.com',
                href: 'mailto:reception@tanushajresort.com',
              },
            ].map(item => (
              <li key={item.label} style={{ marginBottom: 10 }}>
                <a
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 300,
                    color: 'var(--text-dim)',
                    textDecoration: 'none',
                    transition: 'color .2s',
                    lineHeight: 1.6,
                    display: 'block',
                  }}
                  onMouseEnter={e =>
                    ((e.target as HTMLAnchorElement).style.color = 'var(--cream)')
                  }
                  onMouseLeave={e =>
                    ((e.target as HTMLAnchorElement).style.color = 'var(--text-dim)')
                  }
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: 24,
          borderTop: '1px solid var(--border)',
        }}
        className="footer-bar"
      >
        <p style={{ fontSize: '0.72rem', fontWeight: 300, color: 'var(--text-dim)' }}>
          © {year} Tanushaj Beach Resort. All rights reserved.
        </p>
        <p style={{ fontSize: '0.72rem', fontWeight: 300, color: 'var(--text-dim)' }}>
          Kune KM 1 · Shëngjin · Albania 4503
        </p>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .footer-grid { grid-template-columns: 1fr 1fr !important; }
          footer { padding: 60px 28px 28px !important; }
        }
        @media (max-width: 600px) {
          .footer-grid { grid-template-columns: 1fr !important; }
          .footer-bar { flex-direction: column; gap: 10px; text-align: center; }
        }
      `}</style>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string; sectionId?: string }[];
}) {
  return (
    <div>
      <h4
        style={{
          fontSize: '0.55rem',
          fontWeight: 400,
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          color: 'var(--sand)',
          marginBottom: 20,
        }}
      >
        {title}
      </h4>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {links.map(link => (
          <li key={link.label} style={{ marginBottom: 10 }}>
            <a
              href={link.href}
              onClick={
                link.sectionId
                  ? e => {
                      e.preventDefault();
                      const el = document.getElementById(link.sectionId!);
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth' });
                        window.history.pushState(null, '', link.href);
                      }
                    }
                  : undefined
              }
              style={{
                fontSize: '0.78rem',
                fontWeight: 300,
                color: 'var(--text-dim)',
                textDecoration: 'none',
                transition: 'color .2s',
              }}
              onMouseEnter={e => ((e.target as HTMLAnchorElement).style.color = 'var(--cream)')}
              onMouseLeave={e => ((e.target as HTMLAnchorElement).style.color = 'var(--text-dim)')}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
