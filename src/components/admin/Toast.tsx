'use client';

import { useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error';
  onDismiss: () => void;
}

export default function Toast({ message, type = 'success', onDismiss }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [message, onDismiss]);

  const borderColor = type === 'error' ? 'rgba(196,90,90,.5)' : 'rgba(90,158,111,.5)';
  const color = type === 'error' ? '#c45a5a' : '#5a9e6f';

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        background: 'var(--bg-card)',
        border: `1px solid ${borderColor}`,
        color,
        padding: '.8rem 1.4rem',
        fontSize: '.78rem',
        fontWeight: 300,
        zIndex: 999,
        animation: 'toastIn .35s var(--ease) both',
        maxWidth: 320,
      }}
    >
      {message}
      <style>{`@keyframes toastIn { from { opacity:0; transform: translateY(12px); } to { opacity:1; transform: translateY(0); } }`}</style>
    </div>
  );
}
