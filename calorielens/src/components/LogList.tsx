import React from 'react';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'motion/react';
import { Clock3, Trash2, UtensilsCrossed } from 'lucide-react';
import { DailySummary } from '../types';
import { formatCalories, formatMacro } from '../lib/utils';
import { db } from '../lib/db';

interface LogListProps {
  summary: DailySummary;
  selectedDate: Date;
  onDelete: () => void;
}

export default function LogList({ summary, selectedDate, onDelete }: LogListProps) {
  const handleDelete = (id: string) => {
    if (window.confirm('Delete this meal from AirCal?')) {
      db.deleteLog(id);
      onDelete();
    }
  };

  const sortedLogs = summary.logs.slice().sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-4 pb-4">
      <section className="rounded-[2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-5 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--aircal-mint)]">History</div>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-white">{format(selectedDate, 'EEEE, MMM d')}</h2>
          </div>
          <div className="rounded-[1.3rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-4 py-3 text-right">
            <div className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Entries</div>
            <div className="mt-1 text-2xl font-semibold tracking-[-0.05em] text-white">{sortedLogs.length}</div>
          </div>
        </div>
      </section>

      {sortedLogs.length === 0 ? (
        <section className="rounded-[2rem] border border-dashed border-white/12 bg-[rgba(255,255,255,0.04)] p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[rgba(255,255,255,0.08)] text-[var(--aircal-mint)]">
            <UtensilsCrossed className="h-8 w-8" />
          </div>
          <h3 className="mt-5 text-xl font-semibold tracking-[-0.04em] text-white">No meals for this day</h3>
          <p className="mt-2 text-sm leading-6 text-slate-300">Use the camera tab to add one, or switch the date from the dashboard.</p>
        </section>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {sortedLogs.map((log, index) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: index * 0.03 }}
                className="overflow-hidden rounded-[1.8rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.04))] p-3 shadow-[0_14px_26px_rgba(0,0,0,0.14)]"
              >
                <div className="flex items-center gap-3">
                  {log.imageUrl ? (
                    <img src={log.imageUrl} alt={log.name} className="h-20 w-20 rounded-[1.3rem] object-cover" />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-[1.3rem] bg-[rgba(255,255,255,0.08)] text-[var(--aircal-mint)]">
                      <UtensilsCrossed className="h-8 w-8" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="truncate text-lg font-semibold capitalize tracking-[-0.04em] text-white">{log.name}</h3>
                        <div className="mt-1 inline-flex items-center gap-2 text-xs font-medium text-slate-400">
                          <Clock3 className="h-3.5 w-3.5" />
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                        </div>
                        {log.note ? <p className="mt-2 line-clamp-2 text-xs text-slate-400">{log.note}</p> : null}
                      </div>
                      <div className="rounded-[1rem] border border-white/10 bg-[rgba(0,0,0,0.10)] px-3 py-2 text-right">
                        <div className="text-[10px] uppercase tracking-[0.24em] text-slate-500">Energy</div>
                        <div className="mt-1 text-base font-semibold text-white">{formatCalories(log.calories)}</div>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                      <MacroPill label="P" value={formatMacro(log.protein)} />
                      <MacroPill label="C" value={formatMacro(log.carbs)} />
                      <MacroPill label="F" value={formatMacro(log.fat)} />
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(log.id)}
                    className="rounded-[1rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-3 text-slate-400 transition-colors hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function MacroPill({ label, value }: { label: string; value: string }) {
  return <div className="rounded-full border border-white/10 bg-[rgba(0,0,0,0.10)] px-3 py-2">{label} {value}</div>;
}
