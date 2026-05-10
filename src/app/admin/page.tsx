'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import Toast from '@/components/admin/Toast';

interface Stats {
  pending_count: number;
  week_bookings_count: number;
  occupancy_rate: number;
  todays_arrivals: Arrival[];
}

interface Arrival {
  id: string;
  status: string;
  check_in: string;
  check_out: string;
  total_guests: number;
  whatsapp_confirmed: boolean;
  guest: { first_name: string; last_name: string; phone: string };
  rooms: Array<{ guests_in_room: number; room: { name: string } }>;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const loadStats = useCallback(async () => {
    const res = await fetch('/api/admin/stats');
    if (res.ok) setStats(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  async function action(bookingId: string, act: string) {
    const res = await fetch('/api/admin/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: bookingId, action: act }),
    });
    if (res.ok) {
      setToast({ msg: `Marked as ${act.replace('_', ' ')}`, type: 'success' });
      loadStats();
    } else {
      setToast({ msg: 'Action failed — please try again', type: 'error' });
    }
  }

  return (
    <AdminShell>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: '1.8rem', fontWeight: 300, color: 'var(--cream)' }}>
            Dashboard
          </h2>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.3rem', fontWeight: 300 }}>
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={loadStats}
          style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '.5rem .9rem', fontSize: '.65rem', letterSpacing: '.15em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all .2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--sand)'; e.currentTarget.style.color = 'var(--sand)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ flex: 1, height: 120, background: 'var(--bg-warm)', border: '1px solid var(--border)', animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }`}</style>
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }} className="stat-grid">
            <StatCard label="Pending Approval" value={stats?.pending_count ?? 0} accent={stats ? stats.pending_count > 0 : false} href="/admin/bookings?status=pending" />
            <StatCard label="Today's Arrivals" value={stats?.todays_arrivals.length ?? 0} href={`/admin/bookings?from=${new Date().toISOString().slice(0, 10)}&to=${new Date().toISOString().slice(0, 10)}`} />
            <StatCard label="This Week's Bookings" value={stats?.week_bookings_count ?? 0} />
            <StatCard label="14-Day Occupancy" value={`${stats?.occupancy_rate ?? 0}%`} />
          </div>

          {/* Today's Arrivals */}
          {stats && stats.todays_arrivals.length > 0 && (
            <Card title="Today's Arrivals" badge={String(stats.todays_arrivals.length)}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Guest', 'Room', 'Guests', 'Check-out', 'WhatsApp', 'Actions'].map(h => (
                        <th key={h} style={thStyle}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.todays_arrivals.map(arrival => (
                      <tr key={arrival.id} style={{ transition: 'background .2s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                        <td style={tdStyle}>
                          <div style={{ fontWeight: 400, color: 'var(--cream)' }}>
                            {arrival.guest.first_name} {arrival.guest.last_name}
                          </div>
                          <div style={{ fontSize: '.72rem', color: 'var(--text-dim)', marginTop: 2 }}>
                            {arrival.guest.phone}
                          </div>
                        </td>
                        <td style={tdStyle}>{arrival.rooms.map(r => r.room.name).join(', ')}</td>
                        <td style={tdStyle}>{arrival.total_guests}</td>
                        <td style={tdStyle}>{fmtDate(arrival.check_out)}</td>
                        <td style={tdStyle}>
                          {arrival.whatsapp_confirmed ? (
                            <span style={{ fontSize: '.65rem', letterSpacing: '.12em', textTransform: 'uppercase', background: 'rgba(90,158,111,.12)', color: '#5a9e6f', padding: '2px 8px' }}>Confirmed</span>
                          ) : (
                            <button onClick={() => action(arrival.id, 'whatsapp_confirm')} style={smallBtnStyle('#c4a05a')}>
                              Mark Confirmed
                            </button>
                          )}
                        </td>
                        <td style={tdStyle}>
                          <div style={{ display: 'flex', gap: '.4rem' }}>
                            {arrival.status !== 'checked_in' && (
                              <button onClick={() => action(arrival.id, 'check_in')} style={smallBtnStyle('#5a9e6f')}>Check In</button>
                            )}
                            {arrival.status !== 'no_show' && (
                              <button onClick={() => action(arrival.id, 'no_show')} style={smallBtnStyle('#c45a5a')}>No-Show</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Quick links when nothing pending */}
          {stats && stats.pending_count === 0 && stats.todays_arrivals.length === 0 && (
            <Card title="All Caught Up">
              <p style={{ fontSize: '.88rem', fontWeight: 300, color: 'var(--text-muted)', padding: '1.5rem 0', textAlign: 'center' }}>
                No pending approvals and no arrivals today. Head to <a href="/admin/bookings" style={{ color: 'var(--sand)' }}>Bookings</a> to manage reservations.
              </p>
            </Card>
          )}
        </>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onDismiss={() => setToast(null)} />}

      <style>{`
        @media (max-width: 1024px) { .stat-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 600px) { .stat-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </AdminShell>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ label, value, accent, href }: { label: string; value: number | string; accent?: boolean; href?: string }) {
  const baseStyle: React.CSSProperties = {
    display: 'block',
    background: 'var(--bg-warm)',
    border: `1px solid ${accent ? 'rgba(196,169,125,.4)' : 'var(--border)'}`,
    padding: '1.8rem',
    textDecoration: 'none',
    transition: 'border-color .2s',
    cursor: href ? 'pointer' : 'default',
  };
  const inner = (
    <>
      <p style={{ fontSize: '.58rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: '.8rem' }}>{label}</p>
      <p style={{ fontFamily: 'var(--ff-display)', fontSize: '2.2rem', fontWeight: 300, color: accent ? 'var(--sand)' : 'var(--cream)', lineHeight: 1 }}>{value}</p>
    </>
  );
  if (href) {
    return (
      <a
        href={href}
        style={baseStyle}
        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--sand)')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = accent ? 'rgba(196,169,125,.4)' : 'var(--border)')}
      >
        {inner}
      </a>
    );
  }
  return <div style={baseStyle}>{inner}</div>;
}

function Card({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--bg-warm)', border: '1px solid var(--border)', padding: '1.8rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.2rem', fontWeight: 400, color: 'var(--cream)' }}>{title}</span>
        {badge && (
          <span style={{ fontSize: '.55rem', letterSpacing: '.15em', textTransform: 'uppercase', padding: '3px 10px', border: '1px solid var(--border-active)', color: 'var(--sand)' }}>{badge}</span>
        )}
      </div>
      {children}
    </div>
  );
}

const thStyle: React.CSSProperties = {
  fontSize: '.6rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-dim)',
  textAlign: 'left', padding: '.8rem 1rem', borderBottom: '1px solid var(--border)', fontWeight: 400,
};

const tdStyle: React.CSSProperties = {
  padding: '.9rem 1rem', borderBottom: '1px solid var(--border)', fontSize: '.85rem',
  fontWeight: 300, color: 'var(--cream)', verticalAlign: 'middle',
};

function smallBtnStyle(color: string): React.CSSProperties {
  return {
    background: 'none', border: `1px solid ${color}33`, color,
    fontFamily: 'var(--ff-body)', fontSize: '.55rem', letterSpacing: '.15em',
    textTransform: 'uppercase', padding: '4px 10px', cursor: 'pointer', transition: 'all .2s',
    whiteSpace: 'nowrap',
  };
}
