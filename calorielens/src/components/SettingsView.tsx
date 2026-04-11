import React, { useEffect, useState } from 'react';
import { LogOut, Save } from 'lucide-react';
import { db } from '../lib/db';
import { SessionUser } from '../types';

interface SettingsViewProps {
  user: SessionUser;
  onUserChange: (user: SessionUser) => void;
  onLogout: () => void;
}

export default function SettingsView({ onLogout, onUserChange, user }: SettingsViewProps) {
  const [form, setForm] = useState({
    name: user.name,
    age: user.age ? String(user.age) : '',
    heightCm: user.heightCm ? String(user.heightCm) : '',
    weightKg: user.weightKg ? String(user.weightKg) : '',
    calories: String(user.targets.calories),
    protein: String(user.targets.protein),
    carbs: String(user.targets.carbs),
    fat: String(user.targets.fat),
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm({
      name: user.name,
      age: user.age ? String(user.age) : '',
      heightCm: user.heightCm ? String(user.heightCm) : '',
      weightKg: user.weightKg ? String(user.weightKg) : '',
      calories: String(user.targets.calories),
      protein: String(user.targets.protein),
      carbs: String(user.targets.carbs),
      fat: String(user.targets.fat),
    });
  }, [user]);

  const handleSave = () => {
    const nextUser = db.updateProfile({
      name: form.name.trim(),
      age: parseOptionalNumber(form.age),
      heightCm: parseOptionalNumber(form.heightCm),
      weightKg: parseOptionalNumber(form.weightKg),
      targets: {
        calories: Number(form.calories || 0),
        protein: Number(form.protein || 0),
        carbs: Number(form.carbs || 0),
        fat: Number(form.fat || 0),
      },
    });
    onUserChange(nextUser);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4 pb-4">
      <section className="rounded-[2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-5 backdrop-blur">
        <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--aircal-mint)]">Settings</div>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-white">Profile and nutrition targets</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">Adjust the user profile shown in AirCal and update the macro goals used by the dashboard.</p>
      </section>

      <section className="space-y-4 rounded-[2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-5 backdrop-blur">
        <div className="grid grid-cols-1 gap-3">
          <Field label="Display name">
            <input value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none" />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Age">
              <input type="number" value={form.age} onChange={(e) => setForm((current) => ({ ...current, age: e.target.value }))} className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none" />
            </Field>
            <Field label="Height cm">
              <input type="number" value={form.heightCm} onChange={(e) => setForm((current) => ({ ...current, heightCm: e.target.value }))} className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none" />
            </Field>
            <Field label="Weight kg">
              <input type="number" value={form.weightKg} onChange={(e) => setForm((current) => ({ ...current, weightKg: e.target.value }))} className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none" />
            </Field>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-[2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-5 backdrop-blur">
        <div>
          <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-slate-400">Targets</div>
          <h3 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-white">Daily nutrition goals</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Calories">
            <input type="number" value={form.calories} onChange={(e) => setForm((current) => ({ ...current, calories: e.target.value }))} className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none" />
          </Field>
          <Field label="Protein g">
            <input type="number" value={form.protein} onChange={(e) => setForm((current) => ({ ...current, protein: e.target.value }))} className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none" />
          </Field>
          <Field label="Carbs g">
            <input type="number" value={form.carbs} onChange={(e) => setForm((current) => ({ ...current, carbs: e.target.value }))} className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none" />
          </Field>
          <Field label="Fat g">
            <input type="number" value={form.fat} onChange={(e) => setForm((current) => ({ ...current, fat: e.target.value }))} className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none" />
          </Field>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={handleSave} className="flex items-center justify-center gap-2 rounded-[1.4rem] bg-[linear-gradient(135deg,var(--aircal-mint),var(--aircal-sky))] px-4 py-4 text-sm font-semibold text-slate-950">
          <Save className="h-4 w-4" />
          {saved ? 'Saved' : 'Save settings'}
        </button>
        <button
          onClick={() => {
            db.logout();
            onLogout();
          }}
          className="flex items-center justify-center gap-2 rounded-[1.4rem] border border-white/10 bg-[rgba(255,255,255,0.06)] px-4 py-4 text-sm font-semibold text-white"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );
}

function Field({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <label className="block">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">{label}</div>
      {children}
    </label>
  );
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) return undefined;
  return Number(value);
}
