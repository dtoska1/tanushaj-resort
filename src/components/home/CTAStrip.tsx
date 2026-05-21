'use client';

interface CTAStripProps {
  onBookNow: () => void;
}

export default function CTAStrip({ onBookNow }: CTAStripProps) {
  return (
    <section
      style={{
        position: 'relative',
        padding: '100px 60px',
        textAlign: 'center',
        overflow: 'hidden',
        background:
          "url('https://xsvzhvtrfmzozojsbigw.supabase.co/storage/v1/object/public/resort-images/hero-aerial.jpg') center/cover",
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(12,11,9,.78)',
        }}
      />
      <div style={{ position: 'relative', zIndex: 2 }}>
        <h2
          style={{
            fontFamily: 'var(--ff-display)',
            fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
            fontWeight: 300,
            color: 'var(--cream)',
            lineHeight: 1.15,
            marginBottom: '2rem',
          }}
        >
          Ready for
          <br />
          <em style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Your Adriatic Escape?</em>
        </h2>
        <button onClick={onBookNow} className="btn-fill-sand">
          <span>Reserve Your Room</span>
        </button>
      </div>
    </section>
  );
}
