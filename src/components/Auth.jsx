import { useState } from 'react';
import { LogIn, UserPlus, LoaderCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured, diagnoseSupabaseConnection } from '../lib/supabase';
export default function Auth({ onUseOffline }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      if (!isSupabaseConfigured || !supabase) throw new Error('Cloud sign-in is not configured for this deployment. The Supabase URL and anon key must be set in the hosting environment, then the app must be redeployed.');
      const normalizedEmail = email.trim();
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: normalizedEmail, password });
        if (error) throw error;
        setMessage(data.session ? 'Account created. You are signed in.' : 'Account created. Check your email to confirm, then sign in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
        if (error) throw error;
      }
    } catch (err) {
      const raw = String(err?.message || 'Authentication failed.');
      const lower = raw.toLowerCase();
      if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('load failed') || lower.includes('timed out')) {
        const diagnostic = await diagnoseSupabaseConnection();
        setMessage(diagnostic.ok
          ? `Supabase host ${diagnostic.host} responded successfully (HTTP ${diagnostic.status}), but the sign-in request failed. The host is reachable; check that the anon key belongs to this same Supabase project and inspect the browser's sign-in response. Your local records have not been deleted.`
          : `Supabase connection test failed: ${diagnostic.message} Your local records have not been deleted.`);
      } else if (lower.includes('invalid login credentials')) {
        setMessage('Supabase rejected this email/password pair. Confirm the email address and password, and make sure this account was created in the same Supabase project used by the live app.');
      } else if (lower.includes('email not confirmed')) {
        setMessage('This email address is not confirmed yet. Check the inbox for the Supabase confirmation email.');
      } else {
        setMessage(raw);
      }
    }
    finally { setBusy(false); }
  }
  return <main className="auth-wrap"><form className="auth-card" onSubmit={submit}><div className="brand-mark">A</div><p className="eyebrow">YOUR PERSONAL DIGITAL SPACE</p><h1>ALI HUB</h1><p className="muted">{mode === 'login' ? 'Sign in to your personal workspace.' : 'Create your personal workspace account.'}</p><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters" minLength={6} required autoComplete={mode==='login'?'current-password':'new-password'}/></label><button className="primary full" disabled={busy}>{busy ? <LoaderCircle className="spin"/> : mode==='login' ? <LogIn size={17}/> : <UserPlus size={17}/>} {mode==='login'?'Sign in':'Create account'}</button>{message && <p className="notice">{message}</p>}<button type="button" className="text-button" onClick={()=>{setMode(mode==='login'?'signup':'login');setMessage('');}}>{mode==='login'?"Don't have an account? Create one":"Already have an account? Sign in"}</button>{onUseOffline&&<button type="button" className="secondary full" onClick={onUseOffline}>Continue in offline mode</button>}</form></main>;
}