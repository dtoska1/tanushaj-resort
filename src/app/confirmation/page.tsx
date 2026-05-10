import Link from 'next/link';
import Image from 'next/image';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

export const metadata = {
  title: 'Reservation Received — Tanushaj Beach Resort',
};

function fmt(dateStr: string | undefined): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default async function ConfirmationPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const checkIn    = params.check_in;
  const checkOut   = params.check_out;
  const nights     = params.nights ?? '—';
  const guests     = params.guests ?? '—';
  const total      = params.total;
  const roomNames  = params.rooms ?? '—';
  const guestName  = params.name ?? '';

  const firstName = guestName.split(' ')[0] || 'Guest';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-deep)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 24px',
      }}
    >
      {/* Logo */}
      <a href="/" style={{ marginBottom: 48 }}>
        <Image
          src="https://tanushaj-beachresort.com/wp-content/uploads/2025/05/Logo-Tanshaj-_1-e1746532169725.png"
          alt="Tanushaj Beach Resort"
          width={160}
          height={46}
          style={{ height: 46, width: 'auto', filter: 'brightness(0) invert(1)', display: 'block' }}
          priority
        />
      </a>

      {/* Check icon */}
      <div
        style={{
          width: 72,
          height: 72,
          border: '1px solid var(--sand)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.5rem',
          color: 'var(--sand)',
          fontSize: '1.6rem',
          animation: 'scaleIn .5s var(--ease) both',
        }}
      >
        ✓
      </div>

      {/* Title */}
      <h1
        style={{
          fontFamily: 'var(--ff-display)',
          fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
          fontWeight: 300,
          color: 'var(--cream)',
          marginBottom: '.5rem',
          textAlign: 'center',
        }}
      >
        Reservation Received
      </h1>
      <p
        style={{
          fontSize: '.78rem',
          color: 'var(--text-muted)',
          marginBottom: '2.5rem',
          textAlign: 'center',
          maxWidth: 420,
          lineHeight: 1.7,
        }}
      >
        Thank you{firstName !== 'Guest' ? `, ${firstName}` : ''}! Our team will review your reservation and confirm availability shortly. You&apos;ll receive an email confirmation soon.
      </p>

      {/* Summary card */}
      <div
        style={{
          background: 'var(--bg-warm)',
          border: '1px solid var(--border)',
          padding: '1.5rem 2rem',
          width: '100%',
          maxWidth: 440,
          textAlign: 'left',
          marginBottom: '2rem',
        }}
      >
        <p
          style={{
            fontSize: '.6rem',
            letterSpacing: '.25em',
            textTransform: 'uppercase',
            color: 'var(--sand)',
            marginBottom: '1rem',
          }}
        >
          Your Reservation
        </p>

        {[
          { label: 'Check-in',  value: fmt(checkIn) },
          { label: 'Check-out', value: fmt(checkOut) },
          { label: 'Duration',  value: `${nights} night${nights !== '1' ? 's' : ''}` },
          { label: 'Room',      value: roomNames },
          { label: 'Guests',    value: guests },
          ...(total
            ? [{ label: 'Estimated Total', value: `€${Number(total).toFixed(2)} (payable at the hotel)` }]
            : []),
        ].map((row, i, arr) => (
          <div
            key={row.label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '.6rem 0',
              borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
              fontSize: '.82rem',
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
            <span style={{ color: 'var(--cream)', textAlign: 'right', maxWidth: '55%' }}>{row.value}</span>
          </div>
        ))}
      </div>

      {/* Policy note */}
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          fontSize: '.78rem',
          color: 'var(--text-muted)',
          lineHeight: 1.7,
          textAlign: 'center',
          marginBottom: '2rem',
        }}
      >
        <strong style={{ color: 'var(--cream)', display: 'block', marginBottom: '.4rem' }}>
          Cancellation &amp; No-Show Policy
        </strong>
        Free cancellation up to 48 hours before check-in. Cancellations within 48 hours: 1-night fee applies. No-show without notice: full stay fee applies.
        <br /><br />
        To cancel or modify, please contact us:
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          marginBottom: '2.5rem',
        }}
      >
        <a
          href="tel:+355697077775"
          style={{
            fontSize: '.9rem',
            color: 'var(--sand)',
            textDecoration: 'none',
            fontFamily: 'var(--ff-display)',
          }}
        >
          +355 69 707 7775
        </a>
        <a
          href="mailto:tanushaj2@tanushaj-beachresort.com"
          style={{
            fontSize: '.78rem',
            color: 'var(--text-muted)',
            textDecoration: 'none',
            transition: 'color .2s',
          }}
        >
          tanushaj2@tanushaj-beachresort.com
        </a>
      </div>

      {/* Back to home */}
      <Link
        href="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '.5rem',
          fontFamily: 'var(--ff-body)',
          fontSize: '.62rem',
          fontWeight: 400,
          letterSpacing: '.28em',
          textTransform: 'uppercase',
          color: 'var(--sand)',
          textDecoration: 'none',
          border: '1px solid var(--border-active)',
          padding: '12px 32px',
          transition: 'all .4s var(--ease)',
          position: 'relative',
          overflow: 'hidden',
        }}
        className="btn-fill-sand"
      >
        <span>← Back to Home</span>
      </Link>

      <p
        style={{
          marginTop: '3rem',
          fontSize: '.72rem',
          color: 'var(--text-dim)',
          textAlign: 'center',
        }}
      >
        Tanushaj Beach Resort · Kune KM 1 · Shëngjin · Albania 4503
      </p>

      <style>{`
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(.8); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
