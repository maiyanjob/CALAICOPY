import React, { useState } from 'react';
import { LockKeyhole, Mail, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../lib/db';
import { SessionUser } from '../types';

interface AuthScreenProps {
  onAuthenticated: (user: SessionUser) => void;
}

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const user =
        mode === 'signup'
          ? db.register({ name, email, password })
          : db.login({ email, password });
      onAuthenticated(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--aircal-ink)] px-4 py-8 text-white">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-md rounded-[2.2rem] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(117,242,192,0.18),transparent_30%),linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.04))] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
        <div className="inline-flex rounded-full border border-white/10 bg-[rgba(255,255,255,0.06)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--aircal-mint)]">
          AirCal Access
        </div>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.06em] text-white">Keep your nutrition history private and local.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Create a local AirCal account on this device so targets, meal history, and profile settings stay separated per user.</p>

        <div className="mt-6 grid grid-cols-2 rounded-[1.4rem] border border-white/10 bg-[rgba(0,0,0,0.14)] p-1">
          <button onClick={() => setMode('signup')} className={`rounded-[1.1rem] px-4 py-3 text-sm font-semibold ${mode === 'signup' ? 'bg-[rgba(255,255,255,0.10)] text-white' : 'text-slate-400'}`}>
            Create account
          </button>
          <button onClick={() => setMode('login')} className={`rounded-[1.1rem] px-4 py-3 text-sm font-semibold ${mode === 'login' ? 'bg-[rgba(255,255,255,0.10)] text-white' : 'text-slate-400'}`}>
            Sign in
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' ? (
            <Field icon={<UserRound className="h-4 w-4" />} label="Name">
              <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-transparent text-white outline-none" placeholder="Taylor" />
            </Field>
          ) : null}
          <Field icon={<Mail className="h-4 w-4" />} label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-transparent text-white outline-none" placeholder="you@example.com" />
          </Field>
          <Field icon={<LockKeyhole className="h-4 w-4" />} label="Password">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-transparent text-white outline-none" placeholder="Minimum effort, local only" />
          </Field>

          {error ? <div className="rounded-[1.2rem] border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">{error}</div> : null}

          <button type="submit" className="w-full rounded-[1.4rem] bg-[linear-gradient(135deg,var(--aircal-mint),var(--aircal-sky))] px-4 py-4 text-sm font-semibold text-slate-950">
            {mode === 'signup' ? 'Create local account' : 'Continue to AirCal'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function Field({
  children,
  icon,
  label,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <label className="block rounded-[1.3rem] border border-white/10 bg-[rgba(0,0,0,0.14)] px-4 py-3">
      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        {icon}
        {label}
      </div>
      {children}
    </label>
  );
}
