'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@/lib/supabase/client';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);

  // Redirect if already logged in
  useEffect(() => {
    const supabase = createBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) router.replace('/admin');
      else setChecking(false);
    });
  }, [router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const supabase = createBrowserClient();
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authError) {
      setError(authError.message);
    } else {
      router.replace('/admin');
    }
  }

  if (checking) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 32, height: 32, border: '1px solid var(--sand)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-deep)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div style={{ width: '100%', maxWidth: 380 }}>
        {/* Logo / title */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h1 style={{ fontFamily: 'var(--ff-display)', fontSize: '1.6rem', fontWeight: 300, color: 'var(--sand)', marginBottom: '.25rem' }}>
            Tanushaj
          </h1>
          <p style={{ fontSize: '.6rem', letterSpacing: '.25em', textTransform: 'uppercase', color: 'var(--text-dim)' }}>
            Admin Panel
          </p>
        </div>

        <div style={{ background: 'var(--bg-warm)', border: '1px solid var(--border)', padding: '2rem' }}>
          <p style={{ fontFamily: 'var(--ff-display)', fontSize: '1.2rem', fontWeight: 400, color: 'var(--cream)', marginBottom: '1.8rem' }}>
            Sign in to continue
          </p>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="staff@tanushajresort.com"
                style={inputStyle}
                onFocus={e => (e.target.style.borderColor = 'var(--sand)')}
                onBlur={e => (e.target.style.borderColor = 'var(--border)')}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={labelStyle}>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                style={inputStyle}
                onFocus={e => (e.target.style.borderColor = 'var(--sand)')}
                onBlur={e => (e.target.style.borderColor = 'var(--border)')}
              />
            </div>

            {error && (
              <p style={{ marginBottom: '1rem', fontSize: '.78rem', color: '#c45a5a', lineHeight: 1.5 }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '.85rem',
                background: 'var(--sand)',
                color: 'var(--bg-deep)',
                border: 'none',
                fontFamily: 'var(--ff-body)',
                fontSize: '.62rem',
                fontWeight: 400,
                letterSpacing: '.25em',
                textTransform: 'uppercase',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                transition: 'background .3s',
              }}
              onMouseEnter={e => { if (!loading) (e.currentTarget.style.background = 'var(--sand-light)'); }}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--sand)')}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '.72rem', color: 'var(--text-dim)' }}>
          <a href="/" style={{ color: 'inherit', textDecoration: 'none' }}>← Back to website</a>
        </p>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '.58rem',
  letterSpacing: '.2em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  marginBottom: '.4rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '.7rem .9rem',
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  color: 'var(--cream)',
  fontFamily: 'var(--ff-body)',
  fontSize: '.85rem',
  fontWeight: 300,
  outline: 'none',
  transition: 'border-color .3s',
};
