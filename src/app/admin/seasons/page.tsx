'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import Toast from '@/components/admin/Toast';

interface Room {
  id: string;
  name: string;
  slug: string;
  max_guests: number;
}

interface PricingEntry {
  id?: string;
  room_id: string;
  room_name?: string;
  price_per_night: number;
}

interface Season {
  id: string;
  season_name: string;
  start_date: string;
  end_date: string;
  min_nights: number;
  pricing: PricingEntry[];
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function seasonStatus(s: Season): 'active' | 'upcoming' | 'past' {
  const now = new Date();
  const start = new Date(s.start_date);
  const end = new Date(s.end_date);
  if (now >= start && now <= end) return 'active';
  if (now < start) return 'upcoming';
  return 'past';
}

const STATUS_LABELS = { active: 'Active Now', upcoming: 'Upcoming', past: 'Past' };
const STATUS_COLORS = {
  active:   { bg: 'rgba(90,158,111,.12)', color: '#5a9e6f' },
  upcoming: { bg: 'rgba(196,160,90,.12)', color: '#c4a05a' },
  past:     { bg: 'rgba(90,83,71,.2)',    color: '#5a5347' },
};

export default function AdminSeasons() {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  // Add form state
  const [newName, setNewName] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newMin, setNewMin] = useState(2);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/seasons');
    if (res.ok) {
      const data = await res.json();
      setSeasons(data.seasons || []);
      setRooms(data.rooms || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function updateSeasonField(id: string, field: keyof Season, value: string | number) {
    setSeasons(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  }

  function updatePricing(seasonId: string, roomId: string, price: number) {
    setSeasons(prev => prev.map(s => {
      if (s.id !== seasonId) return s;
      const existing = s.pricing.find(p => p.room_id === roomId);
      if (existing) {
        return { ...s, pricing: s.pricing.map(p => p.room_id === roomId ? { ...p, price_per_night: price } : p) };
      }
      return { ...s, pricing: [...s.pricing, { room_id: roomId, price_per_night: price }] };
    }));
  }

  async function saveSeason(season: Season) {
    setSaving(m => ({ ...m, [season.id]: true }));
    const res = await fetch('/api/admin/seasons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        season_id: season.id,
        season_name: season.season_name,
        start_date: season.start_date,
        end_date: season.end_date,
        min_nights: season.min_nights,
        pricing: season.pricing,
      }),
    });
    setSaving(m => ({ ...m, [season.id]: false }));
    if (res.ok) {
      setToast({ msg: `"${season.season_name}" saved`, type: 'success' });
      load();
    } else {
      setToast({ msg: 'Save failed — please try again', type: 'error' });
    }
  }

  async function deleteSeason(season: Season) {
    if (!confirm(`Delete "${season.season_name}"? This will also remove all pricing for this season.`)) return;
    const res = await fetch(`/api/admin/seasons?season_id=${season.id}`, { method: 'DELETE' });
    if (res.ok) {
      setToast({ msg: `"${season.season_name}" deleted`, type: 'success' });
      load();
    } else {
      setToast({ msg: 'Delete failed', type: 'error' });
    }
  }

  async function createSeason() {
    if (!newName.trim() || !newStart || !newEnd) {
      setToast({ msg: 'Please fill in all required fields', type: 'error' });
      return;
    }
    if (new Date(newEnd) <= new Date(newStart)) {
      setToast({ msg: 'End date must be after start date', type: 'error' });
      return;
    }
    setCreating(true);
    const res = await fetch('/api/admin/seasons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        season_name: newName,
        start_date: newStart,
        end_date: newEnd,
        min_nights: newMin,
        pricing: rooms.map(r => ({ room_id: r.id, price_per_night: 0 })),
      }),
    });
    setCreating(false);
    if (res.ok) {
      setToast({ msg: `"${newName}" created — set the nightly rates below`, type: 'success' });
      setNewName(''); setNewStart(''); setNewEnd(''); setNewMin(2);
      setShowAddForm(false);
      load();
    } else {
      setToast({ msg: 'Create failed', type: 'error' });
    }
  }

  const sortedSeasons = [...seasons].sort((a, b) => a.start_date.localeCompare(b.start_date));

  return (
    <AdminShell>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: '1.8rem', fontWeight: 300, color: 'var(--cream)' }}>Seasons &amp; Pricing</h2>
          <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: '.3rem', fontWeight: 300 }}>
            Manage seasonal dates, minimum night stays, and room pricing.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(v => !v)}
          style={{ padding: '.65rem 1.4rem', background: 'var(--sand)', color: 'var(--bg-deep)', border: 'none', fontFamily: 'var(--ff-body)', fontSize: '.6rem', letterSpacing: '.2em', textTransform: 'uppercase', cursor: 'pointer', transition: 'background .2s' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--sand-light)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--sand)')}
        >
          + Add Season
        </button>
      </div>

      {/* Add form */}
      {showAddForm && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--sand)', padding: '1.5rem', marginBottom: '1.5rem' }}>
          <p style={{ fontFamily: 'var(--ff-display)', fontSize: '1.1rem', color: 'var(--sand)', marginBottom: '1.2rem' }}>New Season</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1rem' }} className="add-grid">
            <Field label="Season Name">
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Peak Summer" style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>
            <Field label="Start Date">
              <input type="date" value={newStart} onChange={e => setNewStart(e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>
            <Field label="End Date">
              <input type="date" value={newEnd} onChange={e => setNewEnd(e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>
            <Field label="Minimum Nights">
              <input type="number" value={newMin} onChange={e => setNewMin(+e.target.value)} min={1} max={14} style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>
          </div>
          <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'flex-end' }}>
            <OutlineBtn onClick={() => setShowAddForm(false)}>Cancel</OutlineBtn>
            <PrimaryBtn onClick={createSeason} disabled={creating}>{creating ? 'Creating…' : 'Create Season'}</PrimaryBtn>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading seasons…</div>
      ) : sortedSeasons.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No seasons yet. Click "+ Add Season" to create one.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {sortedSeasons.map(season => {
            const st = seasonStatus(season);
            const sc = STATUS_COLORS[st];
            const days = Math.round((new Date(season.end_date).getTime() - new Date(season.start_date).getTime()) / 86400000) + 1;

            return (
              <div key={season.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '1.4rem', transition: 'border-color .3s' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-active)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                {/* Season header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
                  <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.1rem', color: 'var(--cream)' }}>{season.season_name}</span>
                  <span style={{ fontSize: '.5rem', letterSpacing: '.15em', textTransform: 'uppercase', padding: '2px 8px', background: sc.bg, color: sc.color }}>{STATUS_LABELS[st]}</span>
                </div>

                {/* Season fields */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.2rem' }} className="season-grid-fields">
                  <Field label="Start Date">
                    <input type="date" value={season.start_date} onChange={e => updateSeasonField(season.id, 'start_date', e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />
                  </Field>
                  <Field label="End Date">
                    <input type="date" value={season.end_date} onChange={e => updateSeasonField(season.id, 'end_date', e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />
                  </Field>
                  <Field label="Minimum Nights">
                    <input type="number" value={season.min_nights} onChange={e => updateSeasonField(season.id, 'min_nights', +e.target.value)} min={1} max={14} style={inputStyle} onFocus={focus} onBlur={blur} />
                  </Field>
                  <Field label="Duration">
                    <div style={{ padding: '.65rem 0', fontSize: '.85rem', color: 'var(--text-muted)' }}>{days} days</div>
                  </Field>
                </div>

                {/* Pricing grid */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.2rem', marginTop: '1.2rem' }}>
                  <p style={{ fontSize: '.58rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.8rem' }}>
                    Nightly Rates by Room Type
                  </p>
                  {rooms.map(room => {
                    const entry = season.pricing.find(p => p.room_id === room.id);
                    const price = entry?.price_per_night ?? 0;
                    return (
                      <div key={room.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: '1rem', padding: '.5rem 0', borderBottom: '1px solid rgba(196,169,125,.08)' }}>
                        <span style={{ fontSize: '.82rem', fontWeight: 300, color: 'var(--cream)' }}>
                          {room.name} <span style={{ color: 'var(--text-dim)', fontSize: '.7rem' }}>(up to {room.max_guests})</span>
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '.3rem' }}>
                          <span style={{ fontSize: '.75rem', color: 'var(--text-dim)' }}>€</span>
                          <input
                            type="number"
                            value={price}
                            min={0}
                            onChange={e => updatePricing(season.id, room.id, +e.target.value)}
                            style={{ ...inputStyle, width: 90, textAlign: 'right', padding: '.5rem .6rem' }}
                            onFocus={focus}
                            onBlur={blur}
                          />
                          <span style={{ fontSize: '.75rem', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>/ night</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'flex-end', marginTop: '1.2rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                  <DangerBtn onClick={() => deleteSeason(season)}>Delete Season</DangerBtn>
                  <PrimaryBtn onClick={() => saveSeason(season)} disabled={saving[season.id]}>
                    {saving[season.id] ? 'Saving…' : 'Save Changes'}
                  </PrimaryBtn>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onDismiss={() => setToast(null)} />}

      <style>{`
        @media (max-width: 900px) {
          .add-grid, .season-grid-fields { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 600px) {
          .add-grid, .season-grid-fields { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </AdminShell>
  );
}

// ── Shared sub-components ────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '.58rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.4rem' }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '.65rem .8rem', background: 'var(--bg-card)', border: '1px solid var(--border)',
  color: 'var(--cream)', fontFamily: 'var(--ff-body)', fontSize: '.82rem', fontWeight: 300,
  outline: 'none', transition: 'border-color .3s',
};

const focus = (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = 'var(--sand)');
const blur = (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = 'var(--border)');

function PrimaryBtn({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ padding: '.5rem 1.2rem', background: 'var(--sand)', color: 'var(--bg-deep)', border: 'none', fontFamily: 'var(--ff-body)', fontSize: '.58rem', letterSpacing: '.2em', textTransform: 'uppercase', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.7 : 1, transition: 'background .2s' }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = 'var(--sand-light)'; }}
      onMouseLeave={e => (e.currentTarget.style.background = 'var(--sand)')}>
      {children}
    </button>
  );
}

function OutlineBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{ padding: '.5rem 1.2rem', background: 'none', border: '1px solid var(--border-active)', color: 'var(--sand)', fontFamily: 'var(--ff-body)', fontSize: '.58rem', letterSpacing: '.2em', textTransform: 'uppercase', cursor: 'pointer', transition: 'background .2s' }}
      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(196,169,125,.06)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
      {children}
    </button>
  );
}

function DangerBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick}
      style={{ padding: '.5rem 1.2rem', background: 'none', border: '1px solid rgba(196,90,90,.4)', color: '#c45a5a', fontFamily: 'var(--ff-body)', fontSize: '.58rem', letterSpacing: '.2em', textTransform: 'uppercase', cursor: 'pointer', transition: 'background .2s' }}
      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(196,90,90,.06)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
      {children}
    </button>
  );
}
