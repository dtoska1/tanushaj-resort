'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import Toast from '@/components/admin/Toast';

interface Room { id: string; name: string; slug: string; }
interface BlockedDate { id: string; blocked_date: string; reason: string; room: { id: string; name: string; slug: string }; }

const REASONS = [
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'private', label: 'Private Use' },
  { value: 'renovation', label: 'Renovation' },
  { value: 'blocked', label: 'Other / General Block' },
];

function fmtDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Build a list of YYYY-MM-DD strings for every day in [start, end]
function dateRange(start: string, end: string): string[] {
  const dates: string[] = [];
  const cur = new Date(start + 'T00:00:00');
  const last = new Date(end + 'T00:00:00');
  while (cur <= last) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

export default function BlockedDatesPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [blocked, setBlocked] = useState<BlockedDate[]>([]);
  const [filterRoom, setFilterRoom] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Form state
  const [formRoom, setFormRoom] = useState('');
  const [formStart, setFormStart] = useState('');
  const [formEnd, setFormEnd] = useState('');
  const [formReason, setFormReason] = useState('blocked');
  const [submitting, setSubmitting] = useState(false);

  const loadRooms = useCallback(async () => {
    const res = await fetch('/api/rooms');
    if (res.ok) {
      const data = await res.json();
      setRooms(data);
      if (data.length > 0 && !formRoom) setFormRoom(data[0].id);
    }
  }, [formRoom]);

  const loadBlocked = useCallback(async () => {
    const url = filterRoom ? `/api/admin/blocked?room_id=${filterRoom}` : '/api/admin/blocked';
    const res = await fetch(url);
    if (res.ok) setBlocked(await res.json());
    setLoading(false);
  }, [filterRoom]);

  useEffect(() => { loadRooms(); }, []);
  useEffect(() => { setLoading(true); loadBlocked(); }, [loadBlocked]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!formRoom || !formStart || !formEnd) {
      setToast({ msg: 'Please fill all required fields', type: 'error' });
      return;
    }
    if (formEnd < formStart) {
      setToast({ msg: 'End date must be on or after start date', type: 'error' });
      return;
    }
    setSubmitting(true);
    const dates = dateRange(formStart, formEnd);
    const res = await fetch('/api/admin/blocked', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room_id: formRoom, dates, reason: formReason }),
    });
    setSubmitting(false);
    if (res.ok) {
      const data = await res.json();
      setToast({ msg: `Blocked ${data.count} date${data.count !== 1 ? 's' : ''} successfully`, type: 'success' });
      setFormStart('');
      setFormEnd('');
      loadBlocked();
    } else {
      const err = await res.json();
      setToast({ msg: err.error || 'Failed to block dates', type: 'error' });
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/blocked?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setToast({ msg: 'Date unblocked', type: 'success' });
      setBlocked(prev => prev.filter(b => b.id !== id));
    } else {
      setToast({ msg: 'Failed to unblock date', type: 'error' });
    }
  }

  // Group blocked dates by room for display
  const grouped = blocked.reduce<Record<string, BlockedDate[]>>((acc, b) => {
    const key = b.room.id;
    if (!acc[key]) acc[key] = [];
    acc[key].push(b);
    return acc;
  }, {});

  const today = new Date().toISOString().slice(0, 10);

  return (
    <AdminShell>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: '1.8rem', fontWeight: 300, color: 'var(--cream)' }}>
            Blocked Dates
          </h2>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.3rem', fontWeight: 300 }}>
            Mark dates as unavailable for individual rooms
          </p>
        </div>
      </div>

      {/* Add Block Form */}
      <div style={{ background: 'var(--bg-warm)', border: '1px solid var(--border)', padding: '1.8rem', marginBottom: '2rem' }}>
        <div style={{ fontFamily: 'var(--ff-display)', fontSize: '1.15rem', fontWeight: 400, color: 'var(--cream)', marginBottom: '1.5rem' }}>
          Block Date Range
        </div>
        <form onSubmit={handleAdd}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.2rem' }}>
            <div>
              <label style={labelStyle}>Room *</label>
              <select value={formRoom} onChange={e => setFormRoom(e.target.value)} style={inputStyle}>
                {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Start Date *</label>
              <input
                type="date"
                value={formStart}
                min={today}
                onChange={e => { setFormStart(e.target.value); if (!formEnd || e.target.value > formEnd) setFormEnd(e.target.value); }}
                style={inputStyle}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>End Date *</label>
              <input
                type="date"
                value={formEnd}
                min={formStart || today}
                onChange={e => setFormEnd(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Reason</label>
              <select value={formReason} onChange={e => setFormReason(e.target.value)} style={inputStyle}>
                {REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
          </div>

          {formStart && formEnd && formEnd >= formStart && (
            <p style={{ fontSize: '.72rem', color: 'var(--text-dim)', marginBottom: '1rem' }}>
              This will block {dateRange(formStart, formEnd).length} day{dateRange(formStart, formEnd).length !== 1 ? 's' : ''} ({fmtDate(formStart)} – {fmtDate(formEnd)})
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              background: submitting ? 'transparent' : 'var(--sand)',
              border: '1px solid var(--sand)',
              color: submitting ? 'var(--sand)' : 'var(--bg-deep)',
              fontFamily: 'var(--ff-body)',
              fontSize: '.65rem',
              letterSpacing: '.18em',
              textTransform: 'uppercase',
              padding: '.65rem 1.6rem',
              cursor: submitting ? 'not-allowed' : 'pointer',
              transition: 'all .2s',
            }}
          >
            {submitting ? 'Blocking…' : 'Block Dates'}
          </button>
        </form>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <span style={{ fontSize: '.65rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--text-dim)' }}>Filter by Room</span>
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilterRoom('')}
            style={filterTabStyle(filterRoom === '')}
          >
            All Rooms
          </button>
          {rooms.map(r => (
            <button
              key={r.id}
              onClick={() => setFilterRoom(r.id)}
              style={filterTabStyle(filterRoom === r.id)}
            >
              {r.name}
            </button>
          ))}
        </div>
      </div>

      {/* Blocked Dates List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1, 2].map(i => (
            <div key={i} style={{ height: 120, background: 'var(--bg-warm)', border: '1px solid var(--border)', animation: 'pulse 1.5s ease-in-out infinite' }} />
          ))}
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }`}</style>
        </div>
      ) : blocked.length === 0 ? (
        <div style={{ background: 'var(--bg-warm)', border: '1px solid var(--border)', padding: '2.5rem', textAlign: 'center' }}>
          <p style={{ fontSize: '.88rem', fontWeight: 300, color: 'var(--text-muted)' }}>
            No blocked dates {filterRoom ? 'for this room' : 'found'}.
          </p>
        </div>
      ) : (
        Object.entries(grouped).map(([roomId, entries]) => (
          <div key={roomId} style={{ background: 'var(--bg-warm)', border: '1px solid var(--border)', padding: '1.8rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
              <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.1rem', fontWeight: 400, color: 'var(--cream)' }}>
                {entries[0].room.name}
              </span>
              <span style={{ fontSize: '.6rem', letterSpacing: '.15em', textTransform: 'uppercase', color: 'var(--text-dim)', border: '1px solid var(--border)', padding: '2px 8px' }}>
                {entries.length} date{entries.length !== 1 ? 's' : ''} blocked
              </span>
            </div>

            {/* Group consecutive dates visually */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Date', 'Day', 'Reason', ''].map(h => (
                      <th key={h} style={thStyle}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entries.map(entry => {
                    const d = new Date(entry.blocked_date + 'T00:00:00');
                    const isPast = entry.blocked_date < today;
                    const reasonLabel = REASONS.find(r => r.value === entry.reason)?.label ?? entry.reason;
                    return (
                      <tr
                        key={entry.id}
                        style={{ transition: 'background .2s', opacity: isPast ? 0.5 : 1 }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover, rgba(196,169,125,.04))')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={tdStyle}>
                          <span style={{ color: isPast ? 'var(--text-dim)' : 'var(--cream)' }}>
                            {fmtDate(entry.blocked_date)}
                          </span>
                          {isPast && (
                            <span style={{ fontSize: '.6rem', color: 'var(--text-dim)', marginLeft: 6 }}>past</span>
                          )}
                        </td>
                        <td style={tdStyle}>
                          {d.toLocaleDateString('en-GB', { weekday: 'long' })}
                        </td>
                        <td style={tdStyle}>
                          <ReasonBadge reason={entry.reason} label={reasonLabel} />
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'right' }}>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            title="Unblock this date"
                            style={{
                              background: 'none',
                              border: '1px solid rgba(196,90,90,.3)',
                              color: '#c45a5a',
                              fontFamily: 'var(--ff-body)',
                              fontSize: '.55rem',
                              letterSpacing: '.15em',
                              textTransform: 'uppercase',
                              padding: '3px 10px',
                              cursor: 'pointer',
                              transition: 'all .2s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(196,90,90,.08)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                          >
                            Unblock
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onDismiss={() => setToast(null)} />}
    </AdminShell>
  );
}

function ReasonBadge({ reason, label }: { reason: string; label: string }) {
  const colorMap: Record<string, string> = {
    maintenance: '#c4a05a',
    renovation: '#c4a05a',
    private: '#7a9ecf',
    blocked: '#8a8070',
  };
  const color = colorMap[reason] ?? '#8a8070';
  return (
    <span style={{
      fontSize: '.6rem',
      letterSpacing: '.12em',
      textTransform: 'uppercase',
      color,
      background: `${color}18`,
      padding: '2px 8px',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
}

function filterTabStyle(active: boolean): React.CSSProperties {
  return {
    background: active ? 'rgba(196,169,125,.1)' : 'none',
    border: `1px solid ${active ? 'var(--border-active)' : 'var(--border)'}`,
    color: active ? 'var(--sand)' : 'var(--text-muted)',
    fontFamily: 'var(--ff-body)',
    fontSize: '.6rem',
    letterSpacing: '.15em',
    textTransform: 'uppercase',
    padding: '.35rem .85rem',
    cursor: 'pointer',
    transition: 'all .2s',
  };
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '.6rem',
  letterSpacing: '.18em',
  textTransform: 'uppercase',
  color: 'var(--text-dim)',
  marginBottom: '.5rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--bg-deep)',
  border: '1px solid var(--border)',
  color: 'var(--cream)',
  fontFamily: 'var(--ff-body)',
  fontSize: '.85rem',
  fontWeight: 300,
  padding: '.6rem .8rem',
  outline: 'none',
  boxSizing: 'border-box',
  colorScheme: 'dark',
};

const thStyle: React.CSSProperties = {
  fontSize: '.6rem',
  letterSpacing: '.2em',
  textTransform: 'uppercase',
  color: 'var(--text-dim)',
  textAlign: 'left',
  padding: '.8rem 1rem',
  borderBottom: '1px solid var(--border)',
  fontWeight: 400,
};

const tdStyle: React.CSSProperties = {
  padding: '.85rem 1rem',
  borderBottom: '1px solid var(--border)',
  fontSize: '.85rem',
  fontWeight: 300,
  color: 'var(--cream)',
  verticalAlign: 'middle',
};
