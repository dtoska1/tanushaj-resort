'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

interface NavbarProps {
  onBookNow: () => void;
}

const navLinks = [
  { label: 'About', href: '/about', sectionId: 'about' },
  { label: 'Facilities', href: '/facilities', sectionId: 'amenities' },
  { label: 'Rooms', href: '/rooms', sectionId: 'rooms' },
  { label: 'Offers', href: '/offers', sectionId: 'offers' },
  { label: 'Contact', href: '/contact', sectionId: 'contact' },
  { label: 'FAQ', href: '/faq', sectionId: 'faq' },
];

function scrollToSection(sectionId: string, href: string) {
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
    window.history.pushState(null, '', href);
  }
}

export default function Navbar({ onBookNow }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scrollspy: update URL as sections scroll into view
  useEffect(() => {
    const sections = navLinks
      .map(l => ({ id: l.sectionId, href: l.href }))
      .map(({ id, href }) => ({ el: document.getElementById(id), id, href }))
      .filter(({ el }) => el != null) as Array<{ el: HTMLElement; id: string; href: string }>;

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = sections.find(s => s.el === entry.target);
            if (match) {
              setActiveSection(match.id);
              window.history.replaceState(null, '', match.href);
            }
          }
        }
      },
      { threshold: 0.4 }
    );

    sections.forEach(({ el }) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: scrolled ? '16px 56px' : '28px 56px',
          background: scrolled ? 'rgba(12,11,9,.92)' : 'transparent',
          backdropFilter: scrolled ? 'blur(16px)' : 'none',
          borderBottom: scrolled ? '1px solid var(--border)' : 'none',
          transition: 'background .4s var(--ease), padding .35s var(--ease), border-color .4s',
        }}
      >
        {/* Logo */}
        <a
          href="/"
          onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); window.history.pushState(null, '', '/'); }}
          style={{ display: 'flex', alignItems: 'center' }}
        >
          <Image
            src="https://tanushaj-beachresort.com/wp-content/uploads/2025/05/Logo-Tanshaj-_1-e1746532169725.png"
            alt="Tanushaj Beach Resort"
            width={160}
            height={46}
            style={{
              height: scrolled ? 38 : 46,
              width: 'auto',
              objectFit: 'contain',
              filter: 'brightness(0) invert(1)',
              transition: 'height .3s',
            }}
            priority
          />
        </a>

        {/* Desktop links */}
        <ul
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 36,
            listStyle: 'none',
            margin: 0,
            padding: 0,
          }}
          className="nav-links-desktop"
        >
          {navLinks.map(link => {
            const isActive = activeSection === link.sectionId;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={e => { e.preventDefault(); scrollToSection(link.sectionId, link.href); }}
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 400,
                    letterSpacing: '0.22em',
                    textTransform: 'uppercase',
                    color: isActive ? 'var(--sand)' : 'rgba(245,240,232,.55)',
                    textDecoration: 'none',
                    transition: 'color .3s',
                  }}
                  onMouseEnter={e => ((e.target as HTMLAnchorElement).style.color = 'var(--sand)')}
                  onMouseLeave={e =>
                    ((e.target as HTMLAnchorElement).style.color = isActive ? 'var(--sand)' : 'rgba(245,240,232,.55)')
                  }
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Book Now CTA */}
        <button
          onClick={onBookNow}
          className="btn-fill-sand"
          style={{ padding: '10px 24px', fontSize: '0.62rem', letterSpacing: '0.28em' }}
        >
          <span>Book Now</span>
        </button>

        {/* Hamburger */}
        <button
          onClick={() => setMenuOpen(v => !v)}
          className="hamburger-btn"
          aria-label="Toggle menu"
          style={{
            display: 'none',
            flexDirection: 'column',
            gap: 5,
            cursor: 'pointer',
            padding: 4,
            background: 'none',
            border: 'none',
          }}
        >
          <span style={{ display: 'block', width: 22, height: 1, background: 'var(--cream)' }} />
          <span style={{ display: 'block', width: 22, height: 1, background: 'var(--cream)' }} />
          <span style={{ display: 'block', width: 22, height: 1, background: 'var(--cream)' }} />
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 199,
            background: 'rgba(12,11,9,.97)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 32,
          }}
        >
          <button
            onClick={() => setMenuOpen(false)}
            style={{
              position: 'absolute',
              top: 24,
              right: 28,
              background: 'none',
              border: 'none',
              color: 'var(--cream)',
              fontSize: '1.5rem',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
          {navLinks.map(link => (
            <a
              key={link.href}
              href={link.href}
              onClick={e => {
                e.preventDefault();
                setMenuOpen(false);
                scrollToSection(link.sectionId, link.href);
              }}
              style={{
                fontFamily: 'var(--ff-display)',
                fontSize: '2rem',
                fontWeight: 300,
                color: 'var(--cream)',
                textDecoration: 'none',
                letterSpacing: '0.05em',
              }}
            >
              {link.label}
            </a>
          ))}
          <button
            onClick={() => {
              setMenuOpen(false);
              onBookNow();
            }}
            className="btn-fill-sand"
            style={{ marginTop: 16 }}
          >
            <span>Book Now</span>
          </button>
        </div>
      )}

      <style>{`
        @media (max-width: 1024px) {
          .nav-links-desktop { display: none !important; }
          .hamburger-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}
