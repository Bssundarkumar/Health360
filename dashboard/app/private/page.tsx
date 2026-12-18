'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

type Reading = { recorded_at: string; glucose_mg_dl: number; trend_arrow: number | null; source: string };
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export default function PrivateGlucose() {
  const client = useRef<SupabaseClient | null>(null);
  const generation = useRef(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState(false);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  useEffect(() => {
    if (url && key && key.startsWith('sb_publishable_')) {
      client.current = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) } });
      const { data: { subscription } } = client.current.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') { generation.current++; setSignedIn(false); setReadings([]); setCheckedAt(null); }
      });
      return () => { generation.current++; subscription.unsubscribe(); client.current?.auth.stopAutoRefresh(); }; 
    }
    return () => { generation.current++; client.current?.auth.stopAutoRefresh(); };
  }, []);

  const refresh = useCallback(async () => {
    const db = client.current;
    if (!db) return;
    const request = generation.current;
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await db.from('glucose_readings').select('recorded_at,glucose_mg_dl,trend_arrow,source').gte('recorded_at', since).order('recorded_at', { ascending: false }).limit(1000);
    if (request !== generation.current) return;
    if (error) { setReadings([]); setCheckedAt(new Date()); setMessage('Readings are unavailable. Check access or try signing in again.'); return; }
    setReadings((data ?? []).filter((r): r is Reading => typeof r.glucose_mg_dl === 'number' && Number.isFinite(r.glucose_mg_dl) && Number.isFinite(Date.parse(r.recorded_at))));
    setCheckedAt(new Date());
    setMessage('');
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    void refresh();
    const timer = setInterval(() => void refresh(), 60_000);
    return () => clearInterval(timer);
  }, [signedIn, refresh]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client.current || busy) return;
    setBusy(true); setMessage('');
    const { data, error } = await client.current.auth.signInWithPassword({ email, password });
    setPassword('');
    if (error || !data.user || data.user.is_anonymous || data.user.app_metadata.health360_owner !== true) {
      await client.current.auth.signOut();
      setMessage('Sign-in failed or owner access is not configured.');
    } else { setSignedIn(true); }
    setBusy(false);
  }

  async function signOut() {
    generation.current++;
    setSignedIn(false); setReadings([]); setCheckedAt(null); setPassword(''); setMessage('Signed out.');
    await client.current?.auth.signOut();
  }

  const latest = readings[0];
  const stale = latest && Date.now() - Date.parse(latest.recorded_at) > 15 * 60_000;
  return <main className="private-page"><Link href="/">← Demo overview</Link><h1>Private glucose</h1>
    {!url || !key || !key.startsWith('sb_publishable_') ? <p>Private access is not configured. The public dashboard remains in demo mode.</p> : !signedIn ? <form onSubmit={signIn} className="private-form"><p>Sign in with the verified owner account.</p><label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></label><button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form> : <section><button onClick={() => void signOut()}>Sign out</button><h2>Last 24 hours</h2>{latest ? <><p className="private-value">{latest.glucose_mg_dl} <small>mg/dL</small></p><p>Recorded {new Date(latest.recorded_at).toLocaleString()}{stale ? ' · Stale reading' : ''}</p><p>Source: {latest.source}</p><p>{readings.length} readings in the last 24 hours. Last checked {checkedAt?.toLocaleTimeString()}.</p></> : <p>{checkedAt ? 'No accessible readings in the last 24 hours.' : 'Loading readings…'}</p>}<button onClick={() => void refresh()}>Refresh</button><p>Not a medical alarm or treatment decision tool.</p></section>}
    <p role="status">{message}</p></main>;
}
