'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { createBrowserClient } from '@/lib/supabase/client';

interface AdminShellProps {
  children: React.ReactNode;
}

const navItems = [
  {
    section: 'Management',
    items: [
      {
        href: '/admin',
        label: 'Dashboard',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
          </svg>
        ),
      },
      {
        href: '/admin/bookings',
        label: 'Bookings',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        ),
      },
      {
        href: '/admin/seasons',
        label: 'Seasons & Pricing',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
        ),
      },
      {
        href: '/admin/blocked',
        label: 'Blocked Dates',
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
        ),
      },
    ],
  },
];

export default function AdminShell({ children }: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [authChecked, setAuthChecked] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const supabase = createBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace('/admin/login');
      } else {
        setUserEmail(data.user.email ?? '');
        setAuthChecked(true);
      }
    });
  }, [router]);

  async function handleLogout() {
    const supabase = createBrowserClient();
    await supabase.auth.signOut();
    router.replace('/admin/login');
  }

  if (!authChecked) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="admin-spinner" />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } } .admin-spinner { width:32px;height:32px;border:1px solid var(--sand);border-top-color:transparent;border-radius:50%;animation:spin .8s linear infinite; }`}</style>
      </div>
    );
  }

  const sidebarW = collapsed ? 60 : 240;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-deep)' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: sidebarW,
          background: 'var(--bg-warm)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 10,
          transition: 'width .25s var(--ease)',
          overflow: 'hidden',
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: collapsed ? '1.2rem .8rem' : '2rem 1.5rem 1.5rem',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            transition: 'padding .25s',
          }}
        >
          {!collapsed && (
            <div>
              <h1 style={{ fontFamily: 'var(--ff-display)', fontSize: '1.15rem', fontWeight: 400, color: 'var(--sand)', whiteSpace: 'nowrap' }}>
                Tanushaj
              </h1>
              <p style={{ fontSize: '.6rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-dim)', marginTop: '.25rem', whiteSpace: 'nowrap' }}>
                Admin Panel
              </p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(v => !v)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-dim)',
              cursor: 'pointer',
              padding: 4,
              lineHeight: 1,
              fontSize: '1rem',
              transition: 'color .2s',
            }}
            title={collapsed ? 'Expand' : 'Collapse'}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--sand)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-dim)')}
          >
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '1rem 0', flex: 1 }}>
          {navItems.map(section => (
            <div key={section.section}>
              {!collapsed && (
                <div style={{ padding: '.5rem 1.5rem', fontSize: '.55rem', letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--text-dim)', marginTop: '.8rem' }}>
                  {section.section}
                </div>
              )}
              {section.items.map(item => {
                const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: collapsed ? 0 : '.75rem',
                      padding: collapsed ? '.7rem' : '.7rem 1.5rem',
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      fontSize: '.82rem',
                      fontWeight: 300,
                      color: isActive ? 'var(--sand)' : 'var(--text-muted)',
                      textDecoration: 'none',
                      borderLeft: `2px solid ${isActive ? 'var(--sand)' : 'transparent'}`,
                      background: isActive ? 'rgba(196,169,125,.06)' : 'transparent',
                      transition: 'all .2s',
                      whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={e => {
                      if (!isActive) {
                        e.currentTarget.style.color = 'var(--cream)';
                        e.currentTarget.style.background = 'rgba(196,169,125,.04)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (!isActive) {
                        e.currentTarget.style.color = 'var(--text-muted)';
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                    title={collapsed ? item.label : ''}
                  >
                    <span style={{ width: 16, height: 16, flexShrink: 0, opacity: isActive ? 1 : 0.6 }}>
                      {item.icon}
                    </span>
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: collapsed ? '.8rem' : '1.2rem 1.5rem', borderTop: '1px solid var(--border)', fontSize: '.72rem', color: 'var(--text-dim)' }}>
          {!collapsed && (
            <>
              <div style={{ color: 'var(--cream)', fontWeight: 400, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {userEmail}
              </div>
            </>
          )}
          <button
            onClick={handleLogout}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-dim)',
              cursor: 'pointer',
              fontSize: '.65rem',
              letterSpacing: '.15em',
              textTransform: 'uppercase',
              padding: 0,
              transition: 'color .2s',
            }}
            title="Sign out"
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--sand)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-dim)')}
          >
            {collapsed ? '↪' : 'Sign out'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main
        style={{
          marginLeft: sidebarW,
          flex: 1,
          padding: '2.5rem',
          transition: 'margin-left .25s var(--ease)',
          minWidth: 0,
        }}
      >
        {children}
      </main>

      <style>{`
        @media (max-width: 900px) {
          aside { width: 60px !important; }
          main { margin-left: 60px !important; padding: 1.5rem !important; }
        }
      `}</style>
    </div>
  );
}
