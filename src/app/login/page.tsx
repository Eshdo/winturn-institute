'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { School, Lock, User, Mail, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [usernameEmail, setUsernameEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If already logged in, redirect to correct dashboard
    const auth = localStorage.getItem('winturn_auth');
    const role = localStorage.getItem('winturn_role');
    if (auth === 'true') {
      if (role === 'teacher') {
        router.push('/teacher-dashboard');
      } else if (role === 'admin') {
        router.push('/');
      } else {
        // Corrupt legacy session, wipe it
        localStorage.removeItem('winturn_auth');
        localStorage.removeItem('winturn_role');
      }
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Check Admin Credentials via database
      try {
        const resAdmin = await fetch('/api/settings/admin');
        if (resAdmin.ok) {
          const adminCreds = await resAdmin.json();
          if (usernameEmail.trim().toLowerCase() === adminCreds.username.toLowerCase() && password === adminCreds.password) {
            localStorage.setItem('winturn_auth', 'true');
            localStorage.setItem('winturn_role', 'admin');
            localStorage.setItem('winturn_user_name', 'Administrator');
            router.push('/');
            return;
          }
        } else {
          if (usernameEmail.trim().toLowerCase() === 'admin@winturn.edu' && password === 'admin123') {
            localStorage.setItem('winturn_auth', 'true');
            localStorage.setItem('winturn_role', 'admin');
            localStorage.setItem('winturn_user_name', 'Administrator');
            router.push('/');
            return;
          }
        }
      } catch (adminErr) {
        console.error('Error fetching admin credentials, falling back to seed:', adminErr);
        if (usernameEmail.trim().toLowerCase() === 'admin@winturn.edu' && password === 'admin123') {
          localStorage.setItem('winturn_auth', 'true');
          localStorage.setItem('winturn_role', 'admin');
          localStorage.setItem('winturn_user_name', 'Administrator');
          router.push('/');
          return;
        }
      }

      // 2. Otherwise, check teachers database via API
      const res = await fetch('/api/teachers');
      if (!res.ok) {
        throw new Error('Could not contact teacher databases');
      }
      
      const { teachers } = await res.json();
      const matchedTeacher = (teachers || []).find((t: any) => 
        t.username.toLowerCase() === usernameEmail.trim().toLowerCase() && 
        t.password === password &&
        t.status === 'Active'
      );

      if (matchedTeacher) {
        localStorage.setItem('winturn_auth', 'true');
        localStorage.setItem('winturn_role', 'teacher');
        localStorage.setItem('winturn_user_name', matchedTeacher.name);
        localStorage.setItem('winturn_teacher_id', matchedTeacher.id);
        router.push('/teacher-dashboard');
      } else {
        setError('Invalid credentials. Use admin@winturn.edu / admin123, or a registered Teacher Username/Password.');
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'Login connection failed.');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      position: 'relative'
    }}>
      {/* Background blobs */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '25%',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'rgba(99, 102, 241, 0.12)',
        filter: 'blur(80px)',
        zIndex: -1
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '25%',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'rgba(168, 85, 247, 0.1)',
        filter: 'blur(80px)',
        zIndex: -1
      }} />

      <div className="glass-card" style={{
        width: '100%',
        maxWidth: '420px',
        padding: '2.5rem 2rem',
        textAlign: 'center',
        border: '1px solid rgba(255,255,255,0.08)'
      }}>
        {/* Logo */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>
          <img 
            src="/LOGO.png" 
            alt="Winturn Logo" 
            style={{ 
              height: '80px', 
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.2))'
            }} 
          />
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            color: '#fca5a5',
            fontSize: '0.8rem',
            textAlign: 'left',
            marginBottom: '1.5rem'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ textAlign: 'left' }}>
            <label>Username or Admin Email</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                required
                placeholder="charles.x or admin@winturn.edu"
                value={usernameEmail}
                onChange={(e) => setUsernameEmail(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          <div style={{ textAlign: 'left' }}>
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
