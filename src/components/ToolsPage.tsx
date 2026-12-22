import React, { useState } from 'react';
import { ArrowLeft, Car, FileWarning, LogOut } from 'lucide-react';
import { toolsApi, ToolsUser, VehicleRcResult, ChallanRecord } from '../services/toolsApi';
import { LoginForm } from './auth/LoginForm';
import { useSeoMeta } from '../hooks/useSeoMeta';

interface Props {
  onBackToHome: () => void;
}

export const ToolsPage: React.FC<Props> = ({ onBackToHome }) => {
  const [user, setUser] = useState<ToolsUser | null>(() => toolsApi.getCurrentUser());

  useSeoMeta({
    title: 'Vehicle Tools - RC Check & e-Challan Status | ParkBnB India',
    description:
      'Check vehicle RC registration details and e-Challan traffic fine status online, free, for any Indian vehicle. Log in with email, WhatsApp, or Google.',
    canonicalPath: '/tools',
  });

  const handleLogout = () => {
    toolsApi.logout();
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button onClick={onBackToHome} className="flex items-center gap-2 text-slate-400 hover:text-white transition text-sm">
            <ArrowLeft className="w-4 h-4" /> ParkBnB India
          </button>
          {user && (
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 transition text-sm">
              <LogOut className="w-4 h-4" /> Log out
            </button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white text-center">Vehicle Tools</h1>
        <p className="text-slate-400 text-center mt-2 mb-6">
          Look up a vehicle's RC details or check pending e-Challans. Free for any registered ParkBnB user.
        </p>
        <p className="text-slate-500 text-center text-sm mb-10">
          Looking for a dedicated page instead? Try{' '}
          <a href="/vehicle-rc-check" className="text-emerald-400 hover:text-emerald-300 underline">Vehicle RC Check</a>{' '}
          or{' '}
          <a href="/echallan-check" className="text-emerald-400 hover:text-emerald-300 underline">e-Challan Check</a>.
        </p>

        {!user ? (
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8">
            <LoginForm onSuccess={setUser} />
          </div>
        ) : (
          <ToolsDashboard user={user} />
        )}
      </main>
    </div>
  );
};

const ToolsDashboard: React.FC<{ user: ToolsUser }> = ({ user }) => {
  const [activeTool, setActiveTool] = useState<'rc' | 'challan'>('rc');
  const [plate, setPlate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rcResult, setRcResult] = useState<VehicleRcResult | null>(null);
  const [challanResult, setChallanResult] = useState<{ challans: ChallanRecord[]; source: string } | null>(null);

  const handleLookup = async () => {
    const cleanPlate = plate.trim();
    if (!cleanPlate) return;
    setBusy(true);
    setError(null);
    setRcResult(null);
    setChallanResult(null);
    try {
      if (activeTool === 'rc') {
        setRcResult(await toolsApi.searchVehicleRc(cleanPlate));
      } else {
        setChallanResult(await toolsApi.lookupChallans(cleanPlate));
      }
    } catch (err: any) {
      setError(err.message || 'Lookup failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-center text-slate-400 text-sm">
        Signed in as <span className="text-white font-semibold">{user.name || user.email || user.phoneNumber}</span>
      </p>

      <div className="flex gap-2 rounded-xl bg-slate-800/60 p-1">
        <button
          onClick={() => { setActiveTool('rc'); setError(null); setRcResult(null); setChallanResult(null); }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition ${
            activeTool === 'rc' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
        >
          <Car className="w-4 h-4" /> Vehicle RC Lookup
        </button>
        <button
          onClick={() => { setActiveTool('challan'); setError(null); setRcResult(null); setChallanResult(null); }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-semibold transition ${
            activeTool === 'challan' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
        >
          <FileWarning className="w-4 h-4" /> e-Challan Lookup
        </button>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex gap-3">
          <input
            type="text"
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            placeholder="e.g. MH12AB1234"
            className="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-4 py-3 text-white placeholder-slate-500 uppercase tracking-wide focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={handleLookup}
            disabled={busy || !plate.trim()}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-6 rounded-xl transition"
          >
            {busy ? '...' : 'Search'}
          </button>
        </div>

        {error && <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3">{error}</div>}

        {rcResult && (
          <div className="space-y-2 text-sm">
            <Row label="Vehicle Number" value={rcResult.vehicleNumber} />
            <Row label="Make / Model" value={[rcResult.make, rcResult.model, rcResult.variant].filter(Boolean).join(' ') || '—'} />
            <Row label="Fuel Type" value={rcResult.fuelType} />
            <Row label="Vehicle Class" value={rcResult.vehicleClass} />
            <Row label="RTO" value={rcResult.rto} />
            <Row label="Color" value={rcResult.color} />
            <Row label="Registration Date" value={rcResult.registrationDate} />
            <Row label="RC Status" value={rcResult.rcStatus} />
            <Row label="Owner (masked)" value={rcResult.ownerNameMasked} />
            <Row label="Insurance" value={`${rcResult.insurance.provider} · ${rcResult.insurance.status} · valid until ${rcResult.insurance.validUntil}`} />
          </div>
        )}

        {challanResult && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Source: {challanResult.source}</p>
            {challanResult.challans.length === 0 ? (
              <p className="text-emerald-400 text-sm font-semibold">No pending challans found. 🎉</p>
            ) : (
              challanResult.challans.map((c, i) => (
                <div key={i} className="rounded-xl bg-slate-800/60 border border-slate-700 p-4 text-sm space-y-1">
                  {Object.entries(c).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <span className="text-slate-400">{k}</span>
                      <span className="text-white font-medium text-right">{String(v)}</span>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-800 last:border-0">
    <span className="text-slate-400">{label}</span>
    <span className="text-white font-medium text-right">{value}</span>
  </div>
);
