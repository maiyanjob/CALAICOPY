import React from 'react';
import { addDays, format, isToday, isYesterday, subDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Clock3, Droplets, Drumstick, Flame, Wheat } from 'lucide-react';
import { motion } from 'motion/react';
import { DailySummary, NutritionTargets } from '../types';
import { formatCalories, formatMacro } from '../lib/utils';

interface DashboardProps {
  summary: DailySummary;
  selectedDate: Date;
  onChangeDate: (date: Date) => void;
  targets: NutritionTargets;
  userName: string;
}

export default function Dashboard({ summary, selectedDate, onChangeDate, targets, userName }: DashboardProps) {
  const calorieProgress = Math.min((summary.calories / targets.calories) * 100, 100);
  const latestLog = summary.logs.slice().sort((a, b) => b.timestamp - a.timestamp)[0];

  return (
    <div className="space-y-4 pb-4">
      <section className="flex items-center justify-between rounded-[1.6rem] border border-white/10 bg-[rgba(255,255,255,0.04)] px-3 py-3">
        <button
          onClick={() => onChangeDate(subDays(selectedDate, 1))}
          className="rounded-full border border-white/10 bg-[rgba(255,255,255,0.06)] p-3 text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-center">
          <div className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--aircal-mint)]">Overview</div>
          <div className="mt-1 text-lg font-semibold tracking-[-0.04em] text-white">{formatDayLabel(selectedDate)}</div>
        </div>
        <button
          onClick={() => onChangeDate(addDays(selectedDate, 1))}
          disabled={isToday(selectedDate)}
          className="rounded-full border border-white/10 bg-[rgba(255,255,255,0.06)] p-3 text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-[2rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-5 backdrop-blur"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--aircal-mint)]">Daily Energy</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-[-0.06em] text-white">
              {formatCalories(summary.calories)}
              <span className="ml-2 text-lg text-slate-400">kcal</span>
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {summary.calories < targets.calories
                ? `${formatCalories(targets.calories - summary.calories)} kcal left to target`
                : 'You are past your target for this day'}
            </p>
          </div>

          <div className="relative flex h-28 w-28 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="48" fill="transparent" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
              <motion.circle
                initial={{ strokeDasharray: '0 301.6' }}
                animate={{ strokeDasharray: `${(calorieProgress / 100) * 301.6} 301.6` }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                cx="60"
                cy="60"
                r="48"
                fill="transparent"
                stroke="url(#aircal-ring)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="aircal-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#78ffd7" />
                  <stop offset="100%" stopColor="#6bb7ff" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center">
              <div className="text-2xl font-semibold tracking-[-0.05em] text-white">{Math.round(calorieProgress) || 0}%</div>
              <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400">Goal</div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <StatChip icon={<Flame className="h-4 w-4" />} label="Meals" value={`${summary.logs.length}`} />
          <StatChip icon={<Clock3 className="h-4 w-4" />} label="Last Log" value={latestLog ? formatTime(latestLog.timestamp) : '--'} />
          <StatChip
            icon={<Droplets className="h-4 w-4" />}
            label="Focus"
            value={summary.protein >= targets.protein ? 'Protein hit' : `${userName.split(' ')[0] || 'You'} can push`}
          />
        </div>
      </motion.section>

      <section className="grid grid-cols-3 gap-3">
        <MacroCard label="Protein" current={summary.protein} goal={targets.protein} icon={<Drumstick className="h-4 w-4" />} accent="from-sky-400/90 to-cyan-300/90" />
        <MacroCard label="Carbs" current={summary.carbs} goal={targets.carbs} icon={<Wheat className="h-4 w-4" />} accent="from-amber-300/90 to-orange-400/90" />
        <MacroCard label="Fat" current={summary.fat} goal={targets.fat} icon={<Droplets className="h-4 w-4" />} accent="from-rose-300/90 to-pink-400/90" />
      </section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.10),rgba(255,255,255,0.05))] p-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-slate-400">Momentum</p>
            <h3 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-white">Targets for {format(selectedDate, 'MMM d')}</h3>
          </div>
          <div className="rounded-full border border-white/10 bg-[rgba(255,255,255,0.06)] px-3 py-1 text-xs font-medium text-slate-300">
            {format(selectedDate, 'EEEE')}
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <InsightRow label="Calories" current={summary.calories} goal={targets.calories} formatter={(value) => `${formatCalories(value)} kcal`} />
          <InsightRow label="Protein" current={summary.protein} goal={targets.protein} formatter={formatMacro} />
          <InsightRow label="Carbs" current={summary.carbs} goal={targets.carbs} formatter={formatMacro} />
          <InsightRow label="Fat" current={summary.fat} goal={targets.fat} formatter={formatMacro} />
        </div>
      </motion.section>
    </div>
  );
}

function StatChip({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] border border-white/10 bg-[rgba(0,0,0,0.10)] p-3">
      <div className="mb-3 inline-flex rounded-full bg-[rgba(255,255,255,0.08)] p-2 text-[var(--aircal-mint)]">{icon}</div>
      <div className="text-[11px] uppercase tracking-[0.24em] text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-white">{value}</div>
    </div>
  );
}

function MacroCard({
  accent,
  current,
  goal,
  icon,
  label,
}: {
  accent: string;
  current: number;
  goal: number;
  icon: React.ReactNode;
  label: string;
}) {
  const percent = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="rounded-[1.7rem] border border-white/10 bg-[rgba(255,255,255,0.06)] p-4 backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="rounded-full bg-white/10 p-2 text-white">{icon}</div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">{label}</span>
      </div>
      <div className="mt-5 text-2xl font-semibold tracking-[-0.05em] text-white">{formatMacro(current)}</div>
      <div className="mt-1 text-xs text-slate-400">Target {formatMacro(goal)}</div>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[rgba(255,255,255,0.08)]">
        <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 1, delay: 0.15 }} className={`h-full rounded-full bg-gradient-to-r ${accent}`} />
      </div>
    </motion.div>
  );
}

function InsightRow({
  current,
  formatter,
  goal,
  label,
}: {
  current: number;
  formatter: (value: number) => string;
  goal: number;
  label: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-[1.2rem] border border-white/8 bg-[rgba(0,0,0,0.10)] px-4 py-3">
      <div>
        <div className="text-sm font-medium text-white">{label}</div>
        <div className="text-xs text-slate-400">Goal {formatter(goal)}</div>
      </div>
      <div className="text-right">
        <div className="text-sm font-semibold text-white">{formatter(current)}</div>
        <div className="text-xs text-slate-500">{Math.max(goal - current, 0).toFixed(0)} remaining</div>
      </div>
    </div>
  );
}

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatDayLabel(date: Date) {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEEE, MMM d');
}
