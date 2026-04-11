import React, { useEffect, useState } from 'react';
import { Camera, LayoutDashboard, List, Settings, Sparkles } from 'lucide-react';
import AuthScreen from './components/AuthScreen';
import CameraView from './components/CameraView';
import Dashboard from './components/Dashboard';
import LogList from './components/LogList';
import SettingsView from './components/SettingsView';
import { db } from './lib/db';
import { DailySummary, SessionUser } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'camera' | 'log' | 'settings'>('dashboard');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [user, setUser] = useState<SessionUser | null>(null);
  const [summary, setSummary] = useState<DailySummary>({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    logs: [],
  });

  useEffect(() => {
    setUser(db.getSessionUser());
  }, []);

  useEffect(() => {
    if (!user) return;
    setSummary(db.getDailySummary(selectedDate, user.id));
  }, [selectedDate, user]);

  const refreshData = (nextDate = selectedDate, nextUser = user) => {
    if (!nextUser) return;
    setSummary(db.getDailySummary(nextDate, nextUser.id));
  };

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={(sessionUser) => {
          setUser(sessionUser);
          setSelectedDate(new Date());
          setActiveTab('dashboard');
          setSummary(db.getDailySummary(new Date(), sessionUser.id));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--aircal-ink)] text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col overflow-hidden bg-[radial-gradient(circle_at_top,#253449_0%,#111a25_45%,#081019_100%)] shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
        <header className="relative shrink-0 px-5 pb-5 pt-7">
          <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(117,242,192,0.25),transparent_62%)]" />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgba(255,255,255,0.06)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--aircal-mint)] backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                AirCal
              </div>
              <h1 className="text-[2rem] font-semibold tracking-[-0.05em] text-white">Welcome back, {user.name.split(' ')[0]}.</h1>
              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-300">
                Track meals across days, correct scans when needed, and keep your targets dialed in on-device.
              </p>
            </div>
            <div className="rounded-[1.6rem] border border-white/10 bg-[rgba(255,255,255,0.07)] px-4 py-3 text-right backdrop-blur">
              <div className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-slate-400">Targets</div>
              <div className="mt-1 text-lg font-semibold tracking-[-0.04em] text-white">{user.targets.calories} kcal</div>
            </div>
          </div>
        </header>

        <main className="relative flex-1 overflow-y-auto px-4 pb-28">
          {activeTab === 'dashboard' && (
            <Dashboard
              summary={summary}
              selectedDate={selectedDate}
              onChangeDate={(date) => {
                setSelectedDate(date);
                refreshData(date);
              }}
              targets={user.targets}
              userName={user.name}
            />
          )}
          {activeTab === 'camera' && (
            <CameraView
              onSave={() => {
                refreshData();
                setActiveTab('dashboard');
              }}
              onCancel={() => setActiveTab('dashboard')}
            />
          )}
          {activeTab === 'log' && <LogList summary={summary} selectedDate={selectedDate} onDelete={() => refreshData()} />}
          {activeTab === 'settings' && (
            <SettingsView
              user={user}
              onUserChange={(nextUser) => {
                setUser(nextUser);
                refreshData(selectedDate, nextUser);
              }}
              onLogout={() => {
                setUser(null);
                setSummary({ calories: 0, protein: 0, carbs: 0, fat: 0, logs: [] });
                setSelectedDate(new Date());
                setActiveTab('dashboard');
              }}
            />
          )}
        </main>

        <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-md -translate-x-1/2 px-4 pb-5">
          <div className="grid grid-cols-4 items-center rounded-[2rem] border border-white/10 bg-[rgba(9,15,24,0.86)] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
            <NavButton label="Home" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard className="h-5 w-5" />} />
            <NavButton label="History" active={activeTab === 'log'} onClick={() => setActiveTab('log')} icon={<List className="h-5 w-5" />} />
            <div className="flex justify-center">
              <button
                onClick={() => setActiveTab('camera')}
                className="flex h-16 w-16 items-center justify-center rounded-[1.6rem] bg-[linear-gradient(135deg,var(--aircal-mint),var(--aircal-sky))] text-slate-950 shadow-[0_18px_30px_rgba(110,231,183,0.35)] transition-transform active:scale-95"
              >
                <Camera className="h-7 w-7" />
              </button>
            </div>
            <NavButton label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings className="h-5 w-5" />} />
          </div>
        </nav>
      </div>
    </div>
  );
}

function NavButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex h-full flex-col items-center justify-center gap-1 rounded-[1.4rem] py-2 text-xs font-medium transition-colors ${
        active ? 'bg-[rgba(255,255,255,0.08)] text-white' : 'text-slate-400'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export default App;
