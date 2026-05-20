'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import PhoneInput, { isPossiblePhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import type { Room, AvailabilityResponse } from '@/types';

// ─── Min-nights client helper ─────────────────────────────────────────────────
function getMinNights(checkIn: Date): number {
  const month = checkIn.getMonth() + 1;
  if (month === 7 || month === 8) return 3;
  if (month >= 5 && month <= 9) return 2;
  return 2;
}

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// ─── Multi-room entry ─────────────────────────────────────────────────────────
interface RoomEntry {
  roomId: string;
  guestsInRoom: number;
}

// ─── Countries list (abbreviated) ────────────────────────────────────────────
const COUNTRIES = [
  'Albania', 'Austria', 'Belgium', 'Bosnia and Herzegovina', 'Bulgaria',
  'Croatia', 'Czech Republic', 'Denmark', 'Finland', 'France', 'Germany',
  'Greece', 'Hungary', 'Ireland', 'Italy', 'Kosovo', 'Luxembourg',
  'Malta', 'Montenegro', 'Netherlands', 'North Macedonia', 'Norway',
  'Poland', 'Portugal', 'Romania', 'Serbia', 'Slovakia', 'Slovenia',
  'Spain', 'Sweden', 'Switzerland', 'Turkey', 'United Kingdom',
  'United States', 'Canada', 'Australia', 'New Zealand', 'China', 'Japan',
  'South Korea', 'UAE', 'Saudi Arabia', 'Brazil', 'Argentina', 'Mexico',
  'South Africa', 'Israel', 'India', 'Other',
];

// ─── Main component ───────────────────────────────────────────────────────────
interface BookingOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingOverlay({ isOpen, onClose }: BookingOverlayProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [rooms, setRooms] = useState<Room[]>([]);

  // Step 1 — dates
  const [calBaseMonth, setCalBaseMonth] = useState(new Date().getMonth());
  const [calBaseYear, setCalBaseYear] = useState(new Date().getFullYear());
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [calStep, setCalStep] = useState<'in' | 'out'>('in');

  // Step 2 — rooms
  const [totalGuests, setTotalGuests] = useState(2);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [multiRooms, setMultiRooms] = useState<RoomEntry[]>([]);
  const [availability, setAvailability] = useState<Record<string, AvailabilityResponse>>({});
  const [quote, setQuote] = useState<{ total: number; breakdown: Array<{ date: string; price_per_person: number }> } | null>(null);

  // Step 3 — guest form
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState<string | undefined>(undefined);
  const [phoneValid, setPhoneValid] = useState(true);
  const [country, setCountry] = useState('');

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  // ── Load rooms once ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/rooms')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setRooms(data);
      })
      .catch(() => {});
  }, [isOpen]);

  // ── Lock body scroll ──────────────────────────────────────────────────────
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // ── Reset on open ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setCheckIn(null);
      setCheckOut(null);
      setCalStep('in');
      setTotalGuests(2);
      setSelectedRoomId(null);
      setMultiRooms([]);
      setQuote(null);
      setError(null);
      setSubmitting(false);
      setPhone(undefined);
      setPhoneValid(true);
      const now = new Date();
      setCalBaseMonth(now.getMonth());
      setCalBaseYear(now.getFullYear());
    }
  }, [isOpen]);

  // ── Fetch availability + server quote when dates/guests change ───────────
  useEffect(() => {
    if (!checkIn || !checkOut || rooms.length === 0) return;
    const ids = rooms.map(r => r.id).join(',');
    fetch(`/api/availability?rooms=${ids}&check_in=${checkIn}&check_out=${checkOut}&total_guests=${totalGuests}`)
      .then(r => r.json())
      .then(data => {
        const roomList: AvailabilityResponse[] = Array.isArray(data) ? data : (data.rooms ?? []);
        const map: Record<string, AvailabilityResponse> = {};
        roomList.forEach((a: AvailabilityResponse) => { map[a.room_id] = a; });
        setAvailability(map);
        if (data.total_price != null && data.breakdown != null) {
          setQuote({ total: data.total_price, breakdown: data.breakdown });
        }
      })
      .catch(() => {});
  }, [checkIn, checkOut, rooms, totalGuests]);

  // ── Calendar helpers ──────────────────────────────────────────────────────
  const today = new Date().toISOString().split('T')[0];

  const calPick = useCallback(
    (ds: string) => {
      if (ds < today) return;
      if (calStep === 'in') {
        setCheckIn(ds);
        setCheckOut(null);
        setCalStep('out');
      } else {
        if (ds <= (checkIn ?? '')) {
          setCheckIn(ds);
          setCheckOut(null);
          setCalStep('out');
        } else {
          const minN = getMinNights(new Date(checkIn!));
          const ci = new Date(checkIn!);
          const co = new Date(ds);
          const nights = Math.round((co.getTime() - ci.getTime()) / 86400000);
          if (nights < minN) {
            const minCo = new Date(ci);
            minCo.setDate(minCo.getDate() + minN);
            setCheckOut(minCo.toISOString().split('T')[0]);
          } else {
            setCheckOut(ds);
          }
          setCalStep('in');
        }
      }
    },
    [calStep, checkIn, today]
  );

  function calNav(dir: number) {
    let m = calBaseMonth + dir;
    let y = calBaseYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0)  { m = 11; y--; }
    const now = new Date();
    if (y < now.getFullYear() || (y === now.getFullYear() && m < now.getMonth())) return;
    setCalBaseMonth(m);
    setCalBaseYear(y);
  }

  function buildMonthData(year: number, month: number) {
    let startDay = new Date(year, month, 1).getDay() - 1;
    if (startDay < 0) startDay = 6;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: Array<{ ds: string; n: number } | null> = Array(startDay).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ ds, n: d });
    }
    return days;
  }

  // ── Step 2 helpers ────────────────────────────────────────────────────────
  function getAutoAssignedRoom(guests: number): Room | null {
    if (guests === 2) return rooms.find(r => r.slug === 'standard-double') ?? null;
    if (guests === 3) return rooms.find(r => r.slug === 'triple-room') ?? null;
    if (guests === 4) return rooms.find(r => r.slug === 'deluxe-suite') ?? null;
    if (guests === 5) return rooms.find(r => r.slug === 'premium-suite') ?? null;
    return null;
  }

  function suggestMulti(total: number): RoomEntry[] {
    const sortedRooms = [...rooms].sort((a, b) => b.max_guests - a.max_guests);
    const result: RoomEntry[] = [];
    let rem = total;
    for (const r of sortedRooms) {
      if (rem <= 0) break;
      const g = Math.min(r.max_guests, rem);
      result.push({ roomId: r.id, guestsInRoom: g });
      rem -= g;
    }
    return result;
  }

  useEffect(() => {
    if (step === 2) {
      if (totalGuests <= 5) {
        const assigned = getAutoAssignedRoom(totalGuests);
        if (assigned) setSelectedRoomId(assigned.id);
      } else {
        if (multiRooms.length === 0) {
          setMultiRooms(suggestMulti(totalGuests));
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, totalGuests, rooms]);

  // ── Validation & navigation ───────────────────────────────────────────────
  function triggerShake() {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  }

  function nextStep() {
    setError(null);
    if (step === 1) {
      if (!checkIn || !checkOut) { triggerShake(); return; }
    }
    if (step === 2) {
      if (totalGuests <= 5) {
        if (!selectedRoomId) { triggerShake(); return; }
      } else {
        const allocated = multiRooms.reduce((s, r) => s + r.guestsInRoom, 0);
        if (allocated !== totalGuests || multiRooms.length === 0) { triggerShake(); return; }
      }
    }
    if (step === 3) {
      handleSubmit();
      return;
    }
    setStep(s => s + 1);
  }

  // ── Submit booking ────────────────────────────────────────────────────────
  async function handleSubmit() {
    const phoneOk = !!phone && isPossiblePhoneNumber(phone);
    if (!phoneOk) setPhoneValid(false);
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phoneOk || !country) {
      triggerShake();
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const roomsPayload =
      totalGuests <= 5
        ? [{ room_id: selectedRoomId!, guests_in_room: totalGuests }]
        : multiRooms.map(r => ({ room_id: r.roomId, guests_in_room: r.guestsInRoom }));

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          check_in: checkIn,
          check_out: checkOut,
          total_guests: totalGuests,
          rooms: roomsPayload,
          guest: { first_name: firstName, last_name: lastName, email, phone, country },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        setSubmitting(false);
        return;
      }

      // Collect room names for confirmation page
      const roomNames =
        totalGuests <= 5
          ? rooms.find(r => r.id === selectedRoomId)?.name ?? ''
          : multiRooms.map(r => rooms.find(x => x.id === r.roomId)?.name ?? '').join(', ');

      const params = new URLSearchParams({
        check_in: data.check_in,
        check_out: data.check_out,
        nights: String(data.total_nights),
        guests: String(totalGuests),
        total: String(data.estimated_total),
        rooms: roomNames,
        name: `${firstName} ${lastName}`,
      });

      onClose();
      router.push(`/confirmation?${params.toString()}`);
    } catch {
      setError('Network error. Please check your connection and try again.');
      setSubmitting(false);
    }
  }

  if (!isOpen) return null;

  const m2 = calBaseMonth + 1 > 11 ? 0 : calBaseMonth + 1;
  const y2 = calBaseMonth + 1 > 11 ? calBaseYear + 1 : calBaseYear;

  const nights =
    checkIn && checkOut
      ? Math.round((new Date(checkOut).getTime() - new Date(checkIn!).getTime()) / 86400000)
      : 0;

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 500,
        display: 'flex',
        opacity: isOpen ? 1 : 0,
        visibility: isOpen ? 'visible' : 'hidden',
        transition: 'opacity .5s var(--ease), visibility .5s',
      }}
    >
      {/* Visual panel (left, desktop only) */}
      <div
        style={{
          flex: '0 0 42%',
          position: 'relative',
          overflow: 'hidden',
          background: '#0c0b09',
        }}
        className="bk-visual-panel"
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url('${step === 1
              ? 'https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DJI_0178-scaled.jpg'
              : step === 2
              ? (selectedRoomId
                  ? rooms.find(r => r.id === selectedRoomId)?.images?.[0] ??
                    'https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DB__5092-1-scaled.jpg'
                  : 'https://tanushaj-beachresort.com/wp-content/uploads/2025/05/DB__5092-1-scaled.jpg')
              : 'https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/orchid-sea.jpg'
            }')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transition: 'background-image .8s',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(135deg, rgba(12,11,9,.55) 0%, transparent 50%), linear-gradient(to top, rgba(12,11,9,.35) 0%, transparent 40%)',
          }}
        />
        <div style={{ position: 'absolute', bottom: 40, left: 40, right: 40 }}>
          <p style={{ fontFamily: 'var(--ff-display)', fontSize: '1.8rem', fontWeight: 300, color: 'var(--cream)', lineHeight: 1.2 }}>
            Tanushaj<br /><em style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Beach Resort</em>
          </p>
          <p style={{ fontSize: '0.62rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--sand)', marginTop: 12 }}>
            Shëngjin · Albania
          </p>
        </div>
      </div>

      {/* Main panel (right) */}
      <div
        style={{
          flex: 1,
          background: 'var(--bg-deep)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          transform: isOpen ? 'translateX(0)' : 'translateX(60px)',
          transition: 'transform .7s var(--ease) .15s',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.8rem 2.5rem',
            borderBottom: '1px solid var(--border)',
            flexShrink: 0,
          }}
        >
          <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.15rem', color: 'var(--sand)' }}>
            Reserve Your Stay
          </span>
          <button
            onClick={onClose}
            style={{
              width: 44,
              height: 44,
              background: 'none',
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.1rem',
              transition: 'all .3s',
            }}
            aria-label="Close"
            onMouseEnter={e => {
              const el = e.currentTarget;
              el.style.borderColor = 'var(--sand)';
              el.style.color = 'var(--sand)';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget;
              el.style.borderColor = 'var(--border)';
              el.style.color = 'var(--text-muted)';
            }}
          >
            ✕
          </button>
        </div>

        {/* Step indicators */}
        <div style={{ display: 'flex', padding: '1.5rem 2.5rem', flexShrink: 0 }}>
          {['Dates', 'Rooms', 'Details'].map((label, i) => {
            const n = i + 1;
            const active = n === step;
            const completed = n < step;
            return (
              <div
                key={label}
                style={{
                  flex: 1,
                  paddingRight: '1rem',
                  paddingTop: '0.8rem',
                  position: 'relative',
                  cursor: completed ? 'pointer' : 'default',
                }}
                onClick={() => completed && setStep(n)}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: '1rem',
                    height: 1,
                    background: 'var(--border)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    height: 1,
                    background: completed ? 'var(--text-dim)' : active ? 'var(--sand)' : 'transparent',
                    width: active || completed ? 'calc(100% - 1rem)' : '0',
                    transition: 'width .6s var(--ease)',
                  }}
                />
                <p style={{
                  fontSize: '.6rem',
                  letterSpacing: '.2em',
                  textTransform: 'uppercase',
                  color: active || completed ? 'var(--sand)' : 'var(--text-dim)',
                  marginTop: '.2rem',
                  transition: 'color .4s',
                }}>
                  0{n}
                </p>
                <p style={{
                  fontFamily: 'var(--ff-display)',
                  fontSize: '.95rem',
                  color: active ? 'var(--cream)' : completed ? 'var(--text-muted)' : 'var(--text-dim)',
                  marginTop: '.25rem',
                  transition: 'color .4s',
                }}>
                  {label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Step content (scrollable) */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem 2.5rem' }} className="bk-scroll">

          {/* ── Step 1: Dates ── */}
          {step === 1 && (
            <div>
              <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 300, color: 'var(--cream)', marginBottom: '.3rem' }}>
                Choose Your Dates
              </h2>
              <p style={{ fontSize: '.82rem', color: 'var(--text-muted)', marginBottom: '2rem', fontWeight: 300 }}>
                {calStep === 'in' ? 'Select your check-in date' : 'Now select your check-out date'}
                {checkIn && ` · Minimum ${getMinNights(new Date(checkIn))} nights required`}
              </p>

              {/* Selected display */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1.5rem',
                padding: '1rem 1.2rem',
                background: 'var(--bg-warm)',
                border: '1px solid var(--border)',
              }}>
                <div style={{ flex: 1 }}>
                  <span style={{ display: 'block', fontSize: '.55rem', letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.25rem' }}>Check-in</span>
                  <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.15rem', color: checkIn ? 'var(--cream)' : 'var(--text-dim)', fontStyle: checkIn ? 'normal' : 'italic' }}>
                    {checkIn ? fmtDate(checkIn) : 'Select date'}
                  </span>
                </div>
                <span style={{ color: 'var(--text-dim)', fontSize: '1rem', flexShrink: 0 }}>→</span>
                <div style={{ flex: 1 }}>
                  <span style={{ display: 'block', fontSize: '.55rem', letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.25rem' }}>Check-out</span>
                  <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.15rem', color: checkOut ? 'var(--cream)' : 'var(--text-dim)', fontStyle: checkOut ? 'normal' : 'italic' }}>
                    {checkOut ? fmtDate(checkOut) : 'Select date'}
                  </span>
                </div>
                {nights > 0 && (
                  <span style={{ fontSize: '.75rem', letterSpacing: '.1em', textTransform: 'uppercase', background: 'rgba(196,169,125,.1)', color: 'var(--sand)', padding: '4px 10px', flexShrink: 0 }}>
                    {nights} night{nights !== 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {/* Calendar */}
              <div style={{ background: 'var(--bg-warm)', border: '1px solid var(--border)', padding: '1.2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <button onClick={() => calNav(-1)} className="cal-nav-btn" aria-label="Previous month">‹</button>
                  <div style={{ display: 'flex', gap: '2rem' }}>
                    <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.1rem', color: 'var(--cream)' }}>{MONTHS[calBaseMonth]} {calBaseYear}</span>
                    <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.1rem', color: 'var(--cream)' }}>{MONTHS[m2]} {y2}</span>
                  </div>
                  <button onClick={() => calNav(1)} className="cal-nav-btn" aria-label="Next month">›</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }} className="cal-grid">
                  {[[calBaseYear, calBaseMonth], [y2, m2]].map(([yr, mo]) => (
                    <CalendarMonth
                      key={`${yr}-${mo}`}
                      year={yr}
                      month={mo}
                      days={buildMonthData(yr, mo)}
                      checkIn={checkIn}
                      checkOut={checkOut}
                      today={today}
                      calStep={calStep}
                      onPick={calPick}
                      minNights={checkIn ? getMinNights(new Date(checkIn)) : 2}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2: Rooms ── */}
          {step === 2 && (
            <div>
              <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 300, color: 'var(--cream)', marginBottom: '.3rem' }}>
                Select Your Room
              </h2>
              <p style={{ fontSize: '.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem', fontWeight: 300 }}>
                {checkIn && checkOut ? `${fmtDate(checkIn)} → ${fmtDate(checkOut)} · ${nights} night${nights !== 1 ? 's' : ''}` : ''}
              </p>

              {/* Guest counter */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '.6rem', letterSpacing: '.25em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.5rem' }}>
                  Number of Guests
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--bg-warm)', border: '1px solid var(--border)', padding: '.6rem 1rem', width: 'fit-content' }}>
                  <button
                    onClick={() => { setTotalGuests(g => Math.max(2, g - 1)); setSelectedRoomId(null); setMultiRooms([]); }}
                    className="guest-btn"
                  >−</button>
                  <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.4rem', minWidth: '2rem', textAlign: 'center', color: 'var(--cream)' }}>
                    {totalGuests}
                  </span>
                  <button
                    onClick={() => { setTotalGuests(g => Math.min(11, g + 1)); setSelectedRoomId(null); setMultiRooms([]); }}
                    className="guest-btn"
                  >+</button>
                  <span style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>
                    {totalGuests === 1 ? 'guest' : 'guests'}
                  </span>
                </div>
              </div>

              {/* Single room mode (≤5 guests) — auto-assigned */}
              {totalGuests <= 5 && (() => {
                const assigned = getAutoAssignedRoom(totalGuests);
                if (!assigned) return null;
                const avail = availability[assigned.id];
                return (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr',
                    gap: '1.2rem',
                    alignItems: 'center',
                    padding: '1rem',
                    border: '1px solid var(--sand)',
                    background: 'rgba(196,169,125,.04)',
                  }}>
                    <div style={{ width: '100%', height: 90, overflow: 'hidden' }}>
                      <Image
                        src={assigned.images?.[0] ?? ''}
                        alt={assigned.name}
                        width={120}
                        height={90}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div>
                      <span style={{ display: 'inline-block', fontSize: '.5rem', letterSpacing: '.18em', textTransform: 'uppercase', background: 'var(--sand)', color: 'var(--bg-deep)', padding: '2px 8px', marginBottom: '.3rem', fontWeight: 500 }}>
                        Auto-assigned
                      </span>
                      <h3 style={{ fontFamily: 'var(--ff-display)', fontSize: '1.05rem', fontWeight: 400, color: 'var(--cream)', marginBottom: '.25rem' }}>{assigned.name}</h3>
                      <p style={{ fontSize: '.72rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{assigned.short_desc}</p>
                      <p style={{ fontSize: '.6rem', color: 'var(--text-dim)', letterSpacing: '.1em', textTransform: 'uppercase', marginTop: '.3rem' }}>
                        Up to {assigned.max_guests} guests
                      </p>
                      {(avail?.price_per_person_per_night ?? 0) > 0 && (
                        <p style={{ marginTop: '.5rem' }}>
                          <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1rem', fontWeight: 400, color: 'var(--sand)' }}>
                            €{avail.price_per_person_per_night}
                          </span>
                          <span style={{ fontSize: '.58rem', color: 'var(--text-dim)', letterSpacing: '.08em', marginLeft: '.3rem' }}>/ person · night</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Multi-room mode (6+ guests) */}
              {totalGuests > 5 && (
                <MultiRoomBuilder
                  rooms={rooms}
                  multiRooms={multiRooms}
                  totalGuests={totalGuests}
                  availability={availability}
                  onChange={setMultiRooms}
                />
              )}
            </div>
          )}

          {/* ── Step 3: Guest details ── */}
          {step === 3 && (
            <div>
              <h2 style={{ fontFamily: 'var(--ff-display)', fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 300, color: 'var(--cream)', marginBottom: '.3rem' }}>
                Your Details
              </h2>
              <p style={{ fontSize: '.82rem', color: 'var(--text-muted)', marginBottom: '2rem', fontWeight: 300 }}>
                Please fill in your contact information. No payment required — you pay at the hotel.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }} className="form-grid">
                <FormField label="First Name" required>
                  <input
                    type="text"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    placeholder="Andi"
                    className="bk-input"
                  />
                </FormField>
                <FormField label="Last Name" required>
                  <input
                    type="text"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    placeholder="Kola"
                    className="bk-input"
                  />
                </FormField>
                <FormField label="Email Address" required style={{ gridColumn: '1 / -1' }}>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="bk-input"
                  />
                </FormField>
                <FormField label="Phone Number" required>
                  <div className={`bk-phone-wrap${!phoneValid ? ' bk-phone-invalid' : ''}`}>
                    <PhoneInput
                      defaultCountry="AL"
                      international
                      value={phone}
                      onChange={val => { setPhone(val); if (val) setPhoneValid(isPossiblePhoneNumber(val)); }}
                      onBlur={() => setPhoneValid(!phone || isPossiblePhoneNumber(phone))}
                      placeholder="+355 69 707 ..."
                      className="bk-phone-input"
                    />
                  </div>
                  {!phoneValid && (
                    <p style={{ fontSize: '.7rem', color: '#c0776a', marginTop: '.35rem' }}>
                      Please enter a valid phone number.
                    </p>
                  )}
                </FormField>
                <FormField label="Country" required>
                  <select
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="bk-input bk-select"
                  >
                    <option value="">Select country</option>
                    {COUNTRIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </FormField>
              </div>

              {/* Booking summary */}
              <div style={{ background: 'rgba(196,169,125,.06)', border: '1px solid var(--border)', padding: '1.2rem 1.5rem', marginBottom: '1rem' }}>
                <p style={{ fontSize: '.6rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--sand)', marginBottom: '1rem' }}>Reservation Summary</p>
                {[
                  { label: 'Check-in', value: checkIn ? fmtDate(checkIn) : '—' },
                  { label: 'Check-out', value: checkOut ? fmtDate(checkOut) : '—' },
                  { label: 'Duration', value: `${nights} night${nights !== 1 ? 's' : ''}` },
                  { label: 'Guests', value: String(totalGuests) },
                  {
                    label: 'Room',
                    value: totalGuests <= 5
                      ? rooms.find(r => r.id === selectedRoomId)?.name ?? '—'
                      : multiRooms.map(r => rooms.find(x => x.id === r.roomId)?.name ?? '—').join(' + '),
                  },
                ].map(row => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '.82rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                    <span style={{ color: 'var(--cream)' }}>{row.value}</span>
                  </div>
                ))}
                {/* Estimated total — server-computed to handle seasonal boundaries */}
                {quote && quote.total > 0 && (() => {
                  const prices = [...new Set(quote.breakdown.map(b => b.price_per_person))].sort((a, b) => a - b);
                  const isUniform = prices.length === 1;
                  const subtitle = isUniform
                    ? `€${prices[0]}/person · per night · ${totalGuests} guest${totalGuests !== 1 ? 's' : ''} · ${nights} night${nights !== 1 ? 's' : ''}`
                    : `€${prices[0]}–${prices[prices.length - 1]}/person · per night · ${totalGuests} guest${totalGuests !== 1 ? 's' : ''} · ${nights} night${nights !== 1 ? 's' : ''} (seasonal rate changes during stay)`;
                  return (
                    <div style={{ marginTop: '1rem', paddingTop: '.8rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <span style={{ fontSize: '.6rem', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--text-dim)' }}>Estimated Total</span>
                        <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1.5rem', fontWeight: 400, color: 'var(--sand)' }}>
                          €{quote.total.toLocaleString('en-EU')}
                        </span>
                      </div>
                      <p style={{ fontSize: '.65rem', color: 'var(--text-dim)', textAlign: 'right', marginTop: '.2rem' }}>
                        {subtitle}
                      </p>
                    </div>
                  );
                })()}
                <p style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginTop: '1rem', lineHeight: 1.7 }}>
                  Our team will confirm your reservation shortly.
                </p>
              </div>

              {/* No-show notice */}
              <div style={{ background: 'rgba(196,169,125,.04)', border: '1px solid var(--border)', padding: '1rem 1.2rem', fontSize: '.75rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
                <strong style={{ color: 'var(--cream)', display: 'block', marginBottom: '.3rem' }}>Cancellation &amp; No-Show Policy</strong>
                Free cancellation up to 48 hours before check-in. Cancellations within 48 hours: 1-night fee applies. No-show without notice: full stay fee applies.
                <br />To cancel: <a href="tel:+355697077775" style={{ color: 'var(--sand)' }}>+355 69 707 7775</a>
              </div>

              <p style={{
                fontSize: '.7rem',
                color: 'var(--text-muted)',
                textAlign: 'center',
                marginTop: '1rem',
                fontStyle: 'italic',
                lineHeight: 1.6,
              }}>
                Your reservation is subject to confirmation — our reception will respond within 24 hours.
              </p>

              {error && (
                <p style={{ marginTop: '1rem', fontSize: '.8rem', color: '#e05a5a' }}>{error}</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '1.5rem 2.5rem',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <button
            onClick={() => step > 1 && setStep(s => s - 1)}
            style={{
              fontFamily: 'var(--ff-body)',
              fontSize: '.72rem',
              letterSpacing: '.2em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              background: 'none',
              border: 'none',
              cursor: step > 1 ? 'pointer' : 'default',
              padding: '.8rem 0',
              transition: 'color .3s',
              visibility: step > 1 ? 'visible' : 'hidden',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--cream)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            ← Back
          </button>
          <button
            onClick={nextStep}
            disabled={submitting}
            style={{
              fontFamily: 'var(--ff-body)',
              fontSize: '.72rem',
              fontWeight: 400,
              letterSpacing: '.3em',
              textTransform: 'uppercase',
              color: 'var(--bg-deep)',
              background: 'var(--sand)',
              border: 'none',
              padding: '1rem 2.5rem',
              cursor: submitting ? 'not-allowed' : 'pointer',
              transition: 'background .4s var(--ease), transform .15s',
              transform: shake ? 'translateX(-4px)' : 'none',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Sending…' : step === 3 ? 'Send Reservation' : 'Continue'}
          </button>
        </div>
      </div>

      <style>{`
        .bk-visual-panel { display: none; }
        @media (min-width: 900px) { .bk-visual-panel { display: block; } }
        .bk-scroll::-webkit-scrollbar { width: 3px; }
        .bk-scroll::-webkit-scrollbar-thumb { background: var(--border); }
        .cal-nav-btn {
          width: 36px; height: 36px; background: none; border: 1px solid var(--border);
          color: var(--sand); font-size: 1.4rem; cursor: pointer;
          display: flex; align-items: center; justify-content: center; transition: all .3s;
        }
        .cal-nav-btn:hover { border-color: var(--sand); background: rgba(196,169,125,.06); }
        .cal-grid { }
        @media (max-width: 600px) { .cal-grid { grid-template-columns: 1fr !important; } }
        .guest-btn {
          width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
          background: none; border: 1px solid var(--border); color: var(--sand); font-size: 1.1rem;
          cursor: pointer; transition: all .3s;
        }
        .guest-btn:hover { border-color: var(--sand); background: rgba(196,169,125,.06); }
        .bk-input {
          width: 100%; padding: .85rem 1rem; background: var(--bg-warm); border: 1px solid var(--border);
          color: var(--cream); font-family: var(--ff-body); font-size: .85rem; outline: none;
          transition: border-color .3s;
        }
        .bk-input:focus { border-color: var(--sand); }
        .bk-select {
          appearance: none; cursor: pointer;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' stroke='%238a8070' fill='none' stroke-width='1.5'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 1rem center;
        }
        .bk-select option { background: var(--bg-warm); color: var(--cream); }
        @media (max-width: 600px) {
          .form-grid { grid-template-columns: 1fr !important; }
        }
        /* ── Phone input overrides ── */
        .bk-phone-wrap {
          width: 100%; background: var(--bg-warm); border: 1px solid var(--border);
          transition: border-color .3s; display: flex; align-items: center;
        }
        .bk-phone-wrap:focus-within { border-color: var(--sand); }
        .bk-phone-invalid { border-color: #c0776a !important; }
        .bk-phone-input { width: 100%; display: flex; align-items: center; }
        .bk-phone-input .PhoneInputCountry {
          padding: 0 .75rem; border-right: 1px solid var(--border);
          margin: 0; height: 100%; display: flex; align-items: center;
        }
        .bk-phone-input .PhoneInputCountrySelect {
          background: var(--bg-warm); color: var(--cream); border: none; outline: none;
          font-family: var(--ff-body); font-size: .85rem; cursor: pointer;
          appearance: none; padding-right: 1.2rem;
        }
        .bk-phone-input .PhoneInputCountrySelectArrow {
          border-color: var(--text-muted); opacity: 1; margin-left: .4rem;
        }
        .bk-phone-input .PhoneInputInput {
          flex: 1; padding: .85rem 1rem; background: transparent; border: none;
          color: var(--cream); font-family: var(--ff-body); font-size: .85rem; outline: none;
        }
        .bk-phone-input .PhoneInputInput::placeholder { color: var(--text-dim); }
        .bk-phone-input .PhoneInputCountryIcon {
          width: 22px; height: 15px; border-radius: 1px; overflow: hidden;
        }
        .bk-phone-input .PhoneInputCountryIcon--border { box-shadow: none; }
      `}</style>
    </div>
  );
}

// ─── Calendar month component ─────────────────────────────────────────────────
function CalendarMonth({
  year, month, days, checkIn, checkOut, today, calStep, onPick, minNights,
}: {
  year: number;
  month: number;
  days: Array<{ ds: string; n: number } | null>;
  checkIn: string | null;
  checkOut: string | null;
  today: string;
  calStep: 'in' | 'out';
  onPick: (ds: string) => void;
  minNights: number;
}) {
  // Calculate earliest valid checkout
  const minCheckout = checkIn
    ? (() => { const d = new Date(checkIn); d.setDate(d.getDate() + minNights); return d.toISOString().split('T')[0]; })()
    : null;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '.4rem' }}>
        {DAYS.map(d => (
          <span key={d} style={{ textAlign: 'center', fontSize: '.55rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-dim)', padding: '.4rem 0' }}>
            {d}
          </span>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
        {days.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />;
          const { ds, n } = day;
          const isPast = ds < today;
          const isToday = ds === today;
          const isCheckIn = ds === checkIn;
          const isCheckOut = ds === checkOut;
          const isInRange = checkIn && checkOut && ds > checkIn && ds < checkOut;
          const isDisabledCheckout = calStep === 'out' && checkIn && minCheckout && ds > checkIn && ds < minCheckout;

          let bg = 'transparent';
          let color = 'var(--cream)';
          let opacity = isPast ? 0.4 : isDisabledCheckout ? 0.3 : 1;
          let cursor = isPast || isDisabledCheckout ? 'not-allowed' : 'pointer';

          if (isCheckIn || isCheckOut) { bg = 'var(--sand)'; color = 'var(--bg-deep)'; }
          else if (isInRange) { bg = 'rgba(196,169,125,.15)'; color = 'var(--sand-light)'; }

          return (
            <div
              key={ds}
              onClick={() => !isPast && !isDisabledCheckout && onPick(ds)}
              style={{
                textAlign: 'center',
                padding: '.55rem .2rem',
                fontSize: '.8rem',
                fontWeight: 300,
                color,
                background: bg,
                cursor,
                opacity,
                transition: 'all .2s',
                border: isToday ? '1px solid var(--border-active)' : 'none',
              }}
              onMouseEnter={e => {
                if (!isPast && !isDisabledCheckout && !isCheckIn && !isCheckOut) {
                  (e.target as HTMLElement).style.background = 'rgba(196,169,125,.1)';
                }
              }}
              onMouseLeave={e => {
                if (!isCheckIn && !isCheckOut && !isInRange) {
                  (e.target as HTMLElement).style.background = 'transparent';
                }
              }}
            >
              {n}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Multi-room builder ───────────────────────────────────────────────────────
function MultiRoomBuilder({
  rooms, multiRooms, totalGuests, availability, onChange,
}: {
  rooms: Room[];
  multiRooms: RoomEntry[];
  totalGuests: number;
  availability: Record<string, AvailabilityResponse>;
  onChange: (r: RoomEntry[]) => void;
}) {
  const allocated = multiRooms.reduce((s, r) => s + r.guestsInRoom, 0);
  const diff = allocated - totalGuests;

  function updateRoom(idx: number, field: keyof RoomEntry, value: string | number) {
    const next = multiRooms.map((r, i) => {
      if (i !== idx) return r;
      const updated = { ...r, [field]: value };
      if (field === 'roomId') {
        const cap = rooms.find(x => x.id === value)?.max_guests ?? 1;
        updated.guestsInRoom = Math.min(updated.guestsInRoom, cap);
      }
      return updated;
    });
    onChange(next);
  }

  function addRoom() {
    if (multiRooms.length >= 4) return;
    const first = rooms[0];
    onChange([...multiRooms, { roomId: first?.id ?? '', guestsInRoom: 1 }]);
  }

  function removeRoom(idx: number) {
    onChange(multiRooms.filter((_, i) => i !== idx));
  }

  return (
    <div>
      <div style={{ background: 'rgba(196,169,125,.08)', border: '1px solid var(--border-active)', padding: '1rem 1.2rem', marginBottom: '1.5rem', fontSize: '.82rem', color: 'var(--sand-light)', lineHeight: 1.6 }}>
        <span style={{ display: 'inline-block', fontSize: '.55rem', letterSpacing: '.15em', textTransform: 'uppercase', background: 'var(--sand)', color: 'var(--bg-deep)', padding: '2px 8px', marginRight: '.5rem', fontWeight: 500 }}>Info</span>
        For <strong style={{ color: 'var(--sand)' }}>{totalGuests} guests</strong>, please build your room combination below.
      </div>

      {multiRooms.map((entry, i) => {
        const room = rooms.find(r => r.id === entry.roomId);
        const cap = room?.max_guests ?? 4;
        return (
          <div key={i} style={{ background: 'var(--bg-warm)', border: '1px solid var(--border)', padding: '1.2rem', marginBottom: '.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontFamily: 'var(--ff-display)', fontSize: '1rem', color: 'var(--cream)' }}>Room {i + 1}</span>
              {multiRooms.length > 1 && (
                <button
                  onClick={() => removeRoom(i)}
                  style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-dim)', width: 28, height: 28, cursor: 'pointer', fontSize: '.8rem', transition: 'all .3s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = '#e05a5a'; (e.currentTarget as HTMLButtonElement).style.color = '#e05a5a'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-dim)'; }}
                >✕</button>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <FormField label="Room Type">
                <select
                  value={entry.roomId}
                  onChange={e => updateRoom(i, 'roomId', e.target.value)}
                  className="bk-input bk-select"
                >
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name} (up to {r.max_guests})
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Guests in This Room">
                <select
                  value={entry.guestsInRoom}
                  onChange={e => updateRoom(i, 'guestsInRoom', +e.target.value)}
                  className="bk-input bk-select"
                >
                  {Array.from({ length: cap }, (_, j) => j + 1).map(n => (
                    <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </FormField>
            </div>
          </div>
        );
      })}

      {multiRooms.length < 4 && (
        <button
          onClick={addRoom}
          style={{ width: '100%', padding: '.9rem', background: 'none', border: '1px dashed var(--border-active)', color: 'var(--sand)', fontFamily: 'var(--ff-body)', fontSize: '.72rem', letterSpacing: '.15em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all .3s', marginBottom: '1.2rem' }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(196,169,125,.05)'; (e.currentTarget as HTMLButtonElement).style.borderStyle = 'solid'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; (e.currentTarget as HTMLButtonElement).style.borderStyle = 'dashed'; }}
        >
          + Add Another Room
        </button>
      )}

      <div style={{ background: 'rgba(196,169,125,.06)', border: '1px solid var(--border)', padding: '1rem 1.2rem', fontSize: '.82rem' }}>
        {diff === 0 ? (
          <span style={{ color: 'var(--sand-light)' }}>✓ {multiRooms.length} room{multiRooms.length > 1 ? 's' : ''} · {allocated} guests allocated — all set</span>
        ) : diff < 0 ? (
          <span style={{ color: '#e0a05a' }}>⚠ {allocated} of {totalGuests} guests allocated — {-diff} more to assign</span>
        ) : (
          <span style={{ color: '#e05a5a' }}>⚠ {allocated} guests allocated but only {totalGuests} total — reduce by {diff}</span>
        )}
      </div>
    </div>
  );
}

// ─── Form field wrapper ───────────────────────────────────────────────────────
function FormField({
  label,
  required,
  children,
  style,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div style={style}>
      <label style={{ display: 'block', fontSize: '.6rem', letterSpacing: '.25em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '.5rem' }}>
        {label}{required && ' *'}
      </label>
      {children}
    </div>
  );
}
