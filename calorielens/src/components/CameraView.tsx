import React, { useRef, useState } from 'react';
import { format } from 'date-fns';
import { Camera, Check, Loader2, RefreshCw, ScanSearch, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import { analyzeFoodImage } from '../lib/ai';
import { db } from '../lib/db';
import { NutritionalInfo } from '../types';

interface CameraViewProps {
  onSave: () => void;
  onCancel: () => void;
}

type AnalysisDraft = ({ name: string } & NutritionalInfo) & { note?: string };

export default function CameraView({ onSave, onCancel }: CameraViewProps) {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [clarification, setClarification] = useState('');
  const [loggedAt, setLoggedAt] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setImage(base64);
      setMimeType(file.type || 'image/jpeg');
      void analyzeImage(base64, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (base64: string, nextMimeType: string, nextClarification?: string) => {
    setIsAnalyzing(true);
    setError(null);
    if (!nextClarification) {
      setResult(null);
    }

    try {
      const data = await analyzeFoodImage(base64, nextMimeType, nextClarification);
      setResult((current) => ({
        ...data,
        note: current?.note || '',
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (!result) return;

    db.addLog({
      name: result.name,
      calories: Number(result.calories),
      protein: Number(result.protein),
      carbs: Number(result.carbs),
      fat: Number(result.fat),
      imageUrl: image || undefined,
      note: result.note?.trim() || undefined,
      timestamp: new Date(loggedAt).getTime(),
    });
    onSave();
  };

  const handleRetake = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setClarification('');
    setLoggedAt(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const canRefine = Boolean(image && clarification.trim() && !isAnalyzing);

  return (
    <div className="space-y-4 pb-4">
      <div className="rounded-[2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-4 backdrop-blur">
        <div className="mb-4 flex items-center justify-between">
          <button onClick={onCancel} className="rounded-full border border-white/10 bg-[rgba(255,255,255,0.06)] p-3 text-slate-200">
            <X className="h-5 w-5" />
          </button>
          <div className="text-center">
            <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--aircal-mint)]">Capture</div>
            <h2 className="mt-1 text-xl font-semibold tracking-[-0.04em] text-white">Scan with AirCal</h2>
          </div>
          <div className="rounded-full border border-white/10 bg-[rgba(255,255,255,0.06)] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.22em] text-slate-400">
            gemma-4
          </div>
        </div>

        <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleCapture} />

        {!image ? (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-[2rem] border border-dashed border-white/14 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.7rem] bg-[radial-gradient(circle_at_top,rgba(120,255,215,0.18),transparent_36%),linear-gradient(180deg,#1b2735_0%,#101826_100%)] p-5">
              <div className="absolute inset-0 bg-[linear-gradient(transparent_92%,rgba(255,255,255,0.05)_92%),linear-gradient(90deg,transparent_92%,rgba(255,255,255,0.05)_92%)] bg-[length:100%_24px,24px_100%] opacity-35" />
              <div className="relative flex h-full flex-col justify-between">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-[rgba(0,0,0,0.15)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-300">
                  <ScanSearch className="h-3.5 w-3.5 text-[var(--aircal-mint)]" />
                  Vision Capture
                </div>

                <div>
                  <div className="mb-4 inline-flex rounded-[1.5rem] bg-white/10 p-4 text-[var(--aircal-mint)] shadow-[0_18px_36px_rgba(0,0,0,0.2)]">
                    <Camera className="h-10 w-10" />
                  </div>
                  <h3 className="text-3xl font-semibold tracking-[-0.06em] text-white">Aim at the plate.</h3>
                  <p className="mt-3 max-w-xs text-sm leading-6 text-slate-300">
                    AirCal sends the image to your local <span className="font-semibold text-white">gemma-4</span> endpoint, reads visible nutrition labels on packaged food when present, and lets you correct the result before it is saved.
                  </p>
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-[1.4rem] bg-[linear-gradient(135deg,var(--aircal-mint),var(--aircal-sky))] px-5 py-4 text-sm font-semibold text-slate-950 shadow-[0_20px_40px_rgba(107,183,255,0.22)] transition-transform active:scale-[0.98]"
                >
                  Open Camera
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950 shadow-[0_18px_42px_rgba(0,0,0,0.25)]">
              <img src={image} alt="Captured food" className="aspect-square w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(4,8,14,0.88))] p-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgba(0,0,0,0.25)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-200">
                  <ScanSearch className="h-3.5 w-3.5 text-[var(--aircal-mint)]" />
                  {isAnalyzing ? 'Analyzing' : 'Ready'}
                </div>
              </div>

              {isAnalyzing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[rgba(3,8,14,0.70)] backdrop-blur-md">
                  <Loader2 className="h-11 w-11 animate-spin text-[var(--aircal-mint)]" />
                  <div className="text-center">
                    <p className="text-base font-semibold text-white">Running local meal analysis</p>
                    <p className="mt-1 text-sm text-slate-300">AirCal is waiting for gemma-4 to estimate the plate.</p>
                  </div>
                </div>
              )}
            </div>

            {error ? (
              <div className="rounded-[1.6rem] border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-100">
                <div className="font-semibold">Analysis failed</div>
                <p className="mt-1 text-rose-100/80">{error}</p>
                <button onClick={handleRetake} className="mt-3 text-sm font-semibold text-white underline">
                  Try another photo
                </button>
              </div>
            ) : null}

            {result && !isAnalyzing ? (
              <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-5 backdrop-blur">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--aircal-mint)]">Detected Meal Or Package</div>
                    <h3 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-white">Review before saving</h3>
                  </div>
                  <div className="rounded-[1.4rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-right">
                    <div className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Calories</div>
                    <div className="mt-1 text-2xl font-semibold tracking-[-0.05em] text-white">{Math.round(result.calories)}</div>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <Field label="Meal name">
                    <input
                      value={result.name}
                      onChange={(e) => setResult((current) => (current ? { ...current, name: e.target.value } : current))}
                      className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none"
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-3">
                    <NumberField label="Calories" value={result.calories} onChange={(value) => setResult((current) => (current ? { ...current, calories: value } : current))} />
                    <Field label="Log time">
                      <input
                        type="datetime-local"
                        value={loggedAt}
                        onChange={(e) => setLoggedAt(e.target.value)}
                        className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none"
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <NumberField label="Protein" value={result.protein} onChange={(value) => setResult((current) => (current ? { ...current, protein: value } : current))} />
                    <NumberField label="Carbs" value={result.carbs} onChange={(value) => setResult((current) => (current ? { ...current, carbs: value } : current))} />
                    <NumberField label="Fat" value={result.fat} onChange={(value) => setResult((current) => (current ? { ...current, fat: value } : current))} />
                  </div>

                  <Field label="Clarify the photo if the model got it wrong">
                    <textarea
                      value={clarification}
                      onChange={(e) => setClarification(e.target.value)}
                      placeholder="Example: this is a protein bar and the label says 20g protein, 190 calories."
                      className="min-h-24 w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none placeholder:text-slate-500"
                    />
                  </Field>

                  <button
                    onClick={() => image && void analyzeImage(image, mimeType, clarification.trim())}
                    disabled={!canRefine}
                    className="flex w-full items-center justify-center gap-2 rounded-[1.2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className="h-4 w-4" />
                    Refine Estimate
                  </button>

                  <Field label="Notes">
                    <textarea
                      value={result.note || ''}
                      onChange={(e) => setResult((current) => (current ? { ...current, note: e.target.value } : current))}
                      placeholder="Optional note about the meal or portion"
                      className="min-h-20 w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none placeholder:text-slate-500"
                    />
                  </Field>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button onClick={handleRetake} className="flex items-center justify-center gap-2 rounded-[1.4rem] border border-white/10 bg-[rgba(255,255,255,0.06)] px-4 py-4 text-sm font-semibold text-white">
                    <RefreshCw className="h-4 w-4" />
                    Retake
                  </button>
                  <button onClick={handleSave} className="flex items-center justify-center gap-2 rounded-[1.4rem] bg-[linear-gradient(135deg,var(--aircal-mint),var(--aircal-sky))] px-4 py-4 text-sm font-semibold text-slate-950">
                    <Check className="h-5 w-5" />
                    Save Log
                  </button>
                </div>
              </motion.div>
            ) : null}
          </div>
        )}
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

function NumberField({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: number) => void;
  value: number;
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        min="0"
        value={Number.isFinite(value) ? Math.round(value) : 0}
        onChange={(e) => onChange(Number(e.target.value || 0))}
        className="w-full rounded-[1.2rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-white outline-none"
      />
    </Field>
  );
}
