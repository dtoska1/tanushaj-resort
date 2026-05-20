'use client';

import { useState } from 'react';
import { faqItems as faqs } from '@/lib/faq-data';

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="section-pad" style={{ background: 'var(--bg-warm)' }}>
      <div className="section-inner">
        <div style={{ marginBottom: '3.5rem' }}>
          <p className="eyebrow">Questions &amp; Answers</p>
          <h2 className="section-title">
            Frequently Asked
            <br />
            <em>Questions</em>
          </h2>
        </div>

        <div
          style={{
            maxWidth: 780,
            display: 'flex',
            flexDirection: 'column',
            borderTop: '1px solid var(--border)',
          }}
        >
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '1.4rem 0',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--ff-display)',
                      fontSize: 'clamp(1rem, 2vw, 1.2rem)',
                      fontWeight: 400,
                      color: isOpen ? 'var(--cream)' : 'var(--text-muted)',
                      lineHeight: 1.4,
                      transition: 'color .3s',
                    }}
                  >
                    {faq.q}
                  </span>
                  <span
                    style={{
                      flexShrink: 0,
                      width: 22,
                      height: 22,
                      border: '1px solid var(--border-active)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--sand)',
                      fontSize: '0.9rem',
                      marginTop: 2,
                      transition: 'transform .35s var(--ease)',
                      transform: isOpen ? 'rotate(45deg)' : 'none',
                    }}
                  >
                    +
                  </span>
                </button>

                <div
                  style={{
                    maxHeight: isOpen ? 300 : 0,
                    overflow: 'hidden',
                    transition: 'max-height .45s var(--ease)',
                  }}
                >
                  <p
                    style={{
                      fontSize: '0.85rem',
                      fontWeight: 300,
                      lineHeight: 1.85,
                      color: 'var(--text-muted)',
                      paddingBottom: '1.4rem',
                    }}
                  >
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

