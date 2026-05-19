'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import Toast from '@/components/admin/Toast';

interface Season {
  id: string;
  season_name: string;
  start_date: string;
  end_date: string;
  min_nights: number;
  price_per_person: number;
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
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  // Add form state
  const [newName, setNewName] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newMin, setNewMin] = useState(2);
  const [newPrice, setNewPrice] = useState(0);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/seasons');
    if (res.ok) {
      const data = await res.json();
      setSeasons(data.seasons || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function updateField(id: string, field: keyof Season, value: string | number) {
    setSeasons(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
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
        price_per_person: season.price_per_person,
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
    if (!confirm(`Delete "${season.season_name}"?`)) return;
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
        price_per_person: newPrice,
      }),
    });
    setCreating(false);
    if (res.ok) {
      setToast({ msg: `"${newName}" created`, type: 'success' });
      setNewName(''); setNewStart(''); setNewEnd(''); setNewMin(2); setNewPrice(0);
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
            Per-person nightly rate — applies to all rooms within each season.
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '1rem' }} className="add-grid">
            <Field label="Season Name">
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Peak Summer" style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>
            <Field label="Start Date">
              <input type="date" value={newStart} onChange={e => setNewStart(e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>
            <Field label="End Date">
              <input type="date" value={newEnd} onChange={e => setNewEnd(e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>
            <Field label="Min Nights">
              <input type="number" value={newMin} onChange={e => setNewMin(+e.target.value)} min={1} max={14} style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>
            <Field label="€ / Person / Night">
              <input type="number" value={newPrice} onChange={e => setNewPrice(+e.target.value)} min={0} style={inputStyle} onFocus={focus} onBlur={blur} />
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

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
                  <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.1rem', color: 'var(--cream)' }}>{season.season_name}</span>
                  <span style={{ fontSize: '.5rem', letterSpacing: '.15em', textTransform: 'uppercase', padding: '2px 8px', background: sc.bg, color: sc.color }}>{STATUS_LABELS[st]}</span>
                </div>

                {/* Fields grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '1.2rem' }} className="season-grid-fields">
                  <Field label="Start Date">
                    <input type="date" value={season.start_date} onChange={e => updateField(season.id, 'start_date', e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />
                  </Field>
                  <Field label="End Date">
                    <input type="date" value={season.end_date} onChange={e => updateField(season.id, 'end_date', e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />
                  </Field>
                  <Field label="Min Nights">
                    <input type="number" value={season.min_nights} onChange={e => updateField(season.id, 'min_nights', +e.target.value)} min={1} max={14} style={inputStyle} onFocus={focus} onBlur={blur} />
                  </Field>
                  <Field label="€ / Person / Night">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.3rem' }}>
                      <span style={{ fontSize: '.75rem', color: 'var(--text-dim)' }}>€</span>
                      <input
                        type="number"
                        value={season.price_per_person}
                        min={0}
                        onChange={e => updateField(season.id, 'price_per_person', +e.target.value)}
                        style={{ ...inputStyle, width: '100%', textAlign: 'right' }}
                        onFocus={focus}
                        onBlur={blur}
                      />
                    </div>
                  </Field>
                  <Field label="Duration">
                    <div style={{ padding: '.65rem 0', fontSize: '.85rem', color: 'var(--text-muted)' }}>{days} days</div>
                  </Field>
                </div>

                {/* Summary line */}
                <p style={{ fontSize: '.75rem', color: 'var(--text-dim)', marginBottom: '1rem' }}>
                  {fmtDate(season.start_date)} – {fmtDate(season.end_date)} · min {season.min_nights} nights · <strong style={{ color: 'var(--sand)' }}>€{season.price_per_person}</strong>/person/night
                </p>

                <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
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
        @media (max-width: 1100px) {
          .add-grid, .season-grid-fields { grid-template-columns: 1fr 1fr 1fr !important; }
        }
        @media (max-width: 700px) {
          .add-grid, .season-grid-fields { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 500px) {
          .add-grid, .season-grid-fields { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </AdminShell>
  );
}

// ── Shared sub-components ─────────────────────────────────────────────────────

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
const blur  = (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = 'var(--border)');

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
