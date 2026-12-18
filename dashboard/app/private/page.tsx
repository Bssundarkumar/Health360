'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowUpRight, Clock3, Droplets, RefreshCw, ShieldCheck, LogOut } from 'lucide-react';
import { PrivateGlucoseChart } from '@/components/private-glucose-chart';
import { inWindow, readAllPages, summary, type Reading } from '@/lib/glucose';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const windows = [3, 6, 12, 24, 30 * 24, 60 * 24, 90 * 24];
const label = (hours: number) => hours >= 720 ? `${hours / 24} days` : `${hours} hours`;

export default function PrivateGlucose() {
  const client = useRef<SupabaseClient | null>(null);
  const generation = useRef(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState(false);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const [hours, setHours] = useState(24);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (url && key && key.startsWith('sb_publishable_')) {
      client.current = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) } });
      const { data: { subscription } } = client.current.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') { generation.current++; setSignedIn(false); setReadings([]); setCheckedAt(null); setLoading(false); }
      });
      return () => { generation.current++; subscription.unsubscribe(); client.current?.auth.stopAutoRefresh(); };
    }
    return () => { generation.current++; client.current?.auth.stopAutoRefresh(); };
  }, []);

  const refresh = useCallback(async (showLoading = true) => {
    const db = client.current;
    if (!db) return;
    const request = ++generation.current;
    const cancelled = () => request !== generation.current;
    const now = Date.now();
    if (showLoading) { setLoading(true); setReadings([]); setCheckedAt(null); }
    try {
      const start = new Date(now - Math.max(24, hours) * 3600000).toISOString();
      const rows = await readAllPages(async before => {
        let query = db.from('glucose_readings').select('recorded_at,glucose_mg_dl,trend_arrow,source').gte('recorded_at', start).lte('recorded_at', new Date(now).toISOString()).order('recorded_at', { ascending: false }).limit(1000);
        if (before) query = query.lt('recorded_at', before);
        const { data, error } = await query;
        if (error) throw error;
        return (data ?? []) as Reading[];
      }, cancelled);
      if (cancelled()) return;
      setReadings(rows.filter(r => typeof r.glucose_mg_dl === 'number' && Number.isFinite(r.glucose_mg_dl) && Number.isFinite(Date.parse(r.recorded_at))));
      setCheckedAt(now); setMessage('');
    } catch {
      if (!cancelled()) { setReadings([]); setCheckedAt(now); setMessage('Readings are unavailable. Check your connection or sign in again.'); }
    } finally { if (!cancelled()) setLoading(false); }
  }, [hours]);

  useEffect(() => {
    if (!signedIn) return;
    void refresh();
    const timer = setInterval(() => void refresh(false), hours <= 24 ? 60_000 : 300_000);
    return () => { clearInterval(timer); generation.current++; };
  }, [signedIn, refresh, hours]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client.current || busy) return;
    setBusy(true); setMessage('');
    try {
      const { data, error } = await client.current.auth.signInWithPassword({ email, password });
      if (error || !data.user || data.user.is_anonymous || data.user.app_metadata.health360_owner !== true) {
        await client.current.auth.signOut();
        setMessage('Sign-in failed or owner access is not configured.');
      } else { setSignedIn(true); }
    } catch { setMessage('Sign-in is unavailable. Check your connection and try again.'); }
    finally { setPassword(''); setBusy(false); }
  }
  async function signOut() {
    generation.current++;
    setSignedIn(false); setReadings([]); setCheckedAt(null); setPassword(''); setMessage('Signed out.');
    await client.current?.auth.signOut();
  }

  const end = checkedAt ?? 0;
  const selected = useMemo(() => inWindow(readings, hours, end), [readings, hours, end]);
  const stats = useMemo(() => summary(selected), [selected]);
  const latest = readings[0] && end - Date.parse(readings[0].recorded_at) <= 24 * 3600000 ? readings[0] : undefined;
  const stale = latest && checkedAt !== null && checkedAt - Date.parse(latest.recorded_at) > 15 * 60_000;
  const ready = Boolean(url && key?.startsWith('sb_publishable_'));

  return <div className="live-shell"><header className="live-top"><Link className="live-brand" href="/"><span><Activity size={19}/></span> Health<b>360</b></Link><div className="live-top-actions"><span className="live-private"><ShieldCheck size={14}/> Private dashboard</span>{signedIn && <button className="live-signout" onClick={() => void signOut()}><LogOut size={15}/> Sign out</button>}</div></header>
    <main className="live-content">{!ready ? <section className="live-login card"><h1>Private glucose</h1><p>Private access is not configured.</p></section> : !signedIn ? <section className="live-login card"><span className="icon-bubble glucose"><Droplets size={19}/></span><div className="live-eyebrow">YOUR HEALTH, IN ONE PLACE</div><h1>Welcome back.</h1><p>Sign in to view your personal glucose dashboard.</p><form onSubmit={signIn}><label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></label><button disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'} <ArrowUpRight size={16}/></button></form><p className="live-login-note"><ShieldCheck size={15}/> Only the authorized owner can access readings.</p></section> : <>
      <div className="live-intro"><div><div className="live-eyebrow">YOUR HEALTH AT A GLANCE</div><h1>Glucose overview.</h1><p>A clearer picture of your glucose, all in one place.</p></div><button className="live-refresh" onClick={() => void refresh()}><RefreshCw size={15}/> Refresh</button></div>
      <div className="live-status"><span className={stale ? 'live-status-dot stale' : 'live-status-dot'}/>{loading ? 'Loading readings…' : checkedAt === null ? 'Connecting to your readings…' : message ? 'Unable to refresh' : latest ? (stale ? 'Latest reading is stale' : 'Connected to Supabase') : readings.length ? 'Historical readings available · no recent reading' : 'No readings available'}<span className="live-status-time">{checkedAt !== null && `Last checked ${new Date(checkedAt).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}`}</span></div>
      <div className="live-section-heading"><div><h2>Your glucose</h2><p>Readings from your connected source.</p></div><span>LAST {label(hours).toUpperCase()}</span></div>
      <div className="live-metrics"><article className="card live-metric live-latest"><div className="live-card-top"><span className="icon-bubble glucose"><Droplets size={19}/></span><span className="live-badge">LATEST</span></div><p>Latest glucose</p><div className="live-number">{latest?.glucose_mg_dl ?? '—'} <small>mg/dL</small></div><div className="live-meta">{latest ? `Recorded ${new Date(latest.recorded_at).toLocaleString()}${stale ? ' · Stale' : ''}` : checkedAt === null ? 'Loading…' : 'No recent reading'}</div></article>
      <article className="card live-metric"><div className="live-card-top"><span className="icon-bubble activity"><Activity size={19}/></span></div><p>Sample average</p><div className="live-number">{stats?.average ?? '—'} <small>mg/dL</small></div><div className="live-meta">Last {label(hours)} · {stats?.count ?? 0} readings</div></article>
      <article className="card live-metric"><div className="live-card-top"><span className="icon-bubble weight"><Clock3 size={19}/></span></div><p>Observed range</p><div className="live-number live-range">{stats ? `${stats.min}–${stats.max}` : '—'} <small>mg/dL</small></div><div className="live-meta">Lowest to highest · last {label(hours)}</div></article></div>
      <section className="card live-graph-card"><div className="live-graph-heading"><div><h2>Glucose over time</h2><p>Explore your readings over time.</p></div><div className="range-buttons" aria-label="Chart time range">{windows.map(value => <button key={value} type="button" aria-pressed={hours === value} onClick={() => setHours(value)}>{value >= 720 ? `${value / 24}d` : `${value}h`}</button>)}</div></div>{selected.length > 0 && checkedAt !== null ? <PrivateGlucoseChart readings={selected} hours={hours} end={checkedAt}/> : <div className="live-empty">{message || (checkedAt === null ? 'Loading your readings…' : `No readings in the last ${label(hours)}.`)}</div>}<div className="live-chart-footer"><span><i/> Glucose · mg/dL</span><span>Gaps indicate missing readings</span></div></section>
      <div className="live-footnote"><span><ShieldCheck size={15}/> Your readings are private to your account.</span><span>Not a medical alarm or treatment decision tool.</span></div>
    </>}{message && <p className="live-warning" role="status">{message}</p>}</main></div>;
}
