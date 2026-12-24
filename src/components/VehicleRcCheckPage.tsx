import React, { useState } from 'react';
import { ArrowLeft, Car, Search, ShieldCheck } from 'lucide-react';
import { toolsApi, ToolsUser, VehicleRcResult } from '../services/toolsApi';
import { LoginModal } from './auth/LoginModal';
import { SideAdLayout } from './ads/SideAdLayout';
import { ADSENSE_SLOT_RC_LEFT, ADSENSE_SLOT_RC_RIGHT } from '../config/adsenseConfig';
import { useSeoMeta } from '../hooks/useSeoMeta';

interface Props {
  onBackToHome: () => void;
}

const FAQS = [
  {
    q: 'What is a Vehicle RC (Registration Certificate) check?',
    a: 'An RC check looks up a vehicle\'s official registration record - owner details, make/model, fuel type, registration date, insurance and PUC status - using the vehicle\'s number plate. It helps verify a vehicle before buying it secondhand, checking your own vehicle\'s compliance status, or confirming a vehicle\'s identity.',
  },
  {
    q: 'Is this RC check free?',
    a: 'Yes, completely free. You\'ll be asked to log in (email, WhatsApp, or Google) before we run the lookup - this keeps the service free of spam/bot abuse.',
  },
  {
    q: 'Where does this data come from?',
    a: 'Vehicle registration data is sourced from India\'s government vehicle registry (Vahan) via a licensed data partner, and cached for fast repeat lookups.',
  },
  {
    q: 'Is my search private?',
    a: 'Sensitive fields (owner name, chassis number, engine number) are shown masked for privacy. Your search itself is tied to your logged-in account, not shared publicly.',
  },
];

export const VehicleRcCheckPage: React.FC<Props> = ({ onBackToHome }) => {
  const [user, setUser] = useState<ToolsUser | null>(() => toolsApi.getCurrentUser());
  const [plate, setPlate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VehicleRcResult | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  useSeoMeta({
    title: 'Free Vehicle RC Check Online - Verify Car & Bike Registration Details | ParkBnB India',
    description:
      'Check any Indian vehicle\'s RC (registration certificate) details online for free - owner info, make/model, insurance, PUC status, and more. Instant results by number plate.',
    keywords: 'vehicle RC check, RC verification, vehicle registration check online, check car owner details, bike RC status, Vahan RC check',
    canonicalPath: '/vehicle-rc-check',
  });

  const runSearch = async (cleanPlate: string) => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await toolsApi.searchVehicleRc(cleanPlate));
    } catch (err: any) {
      setError(err.message || 'Could not fetch RC details for this vehicle.');
    } finally {
      setBusy(false);
    }
  };

  const handleSearch = () => {
    const cleanPlate = plate.trim();
    if (!cleanPlate) return;
    // Require login before the lookup even runs, not just before showing
    // the result - the backend has no separate "preview" response tier, so
    // gating after the fact was only a cosmetic blur anyone could bypass.
    if (!user) {
      setShowLogin(true);
      return;
    }
    runSearch(cleanPlate);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
          <button onClick={onBackToHome} className="flex items-center gap-2 text-slate-400 hover:text-white transition text-sm">
            <ArrowLeft className="w-4 h-4" /> ParkBnB India
          </button>
        </div>
      </header>

      <main>
       <SideAdLayout leftSlotId={ADSENSE_SLOT_RC_LEFT} rightSlotId={ADSENSE_SLOT_RC_RIGHT}>
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
            <Car className="w-7 h-7 text-emerald-400" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">Vehicle RC Check Online</h1>
          <p className="text-slate-400 mt-3 max-w-xl mx-auto">
            Enter any Indian vehicle's number plate to instantly check its registration certificate (RC) details -
            owner info, make &amp; model, insurance, and PUC status.
          </p>
        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={plate}
            onChange={(e) => setPlate(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="e.g. MH12AB1234"
            className="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-4 py-3.5 text-white placeholder-slate-500 uppercase tracking-wide text-lg focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={handleSearch}
            disabled={busy || !plate.trim()}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-6 py-3.5 rounded-xl transition"
          >
            <Search className="w-5 h-5" /> {busy ? 'Searching...' : 'Check RC Details'}
          </button>
        </div>
        {!user && (
          <p className="text-center text-xs text-slate-500 mt-3">Free - you'll be asked to log in (email, WhatsApp, or Google) before results are shown.</p>
        )}

        <div className="text-center mt-4">
          <a
            href="/vehicle-rc-v2"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 bg-amber-400/10 hover:bg-amber-400/20 px-3.5 py-2 rounded-full transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Verify Vehicle to Prevent Fraud
          </a>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3">{error}</div>
        )}

        {result && (
          <div className="mt-6 rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-2 text-sm">
            <Row label="Vehicle Number" value={result.vehicleNumber} />
            <Row label="Make / Model" value={[result.make, result.model, result.variant].filter(Boolean).join(' ') || '—'} />
            <Row label="Fuel Type" value={result.fuelType} />
            <Row label="Vehicle Class" value={result.vehicleClass} />
            <Row label="RTO" value={result.rto} />
            <Row label="Color" value={result.color} />
            <Row label="Registration Date" value={result.registrationDate} />
            <Row label="RC Status" value={result.rcStatus} />
            <Row label="Owner (masked)" value={result.ownerNameMasked} />
            <Row
              label="Insurance"
              value={`${result.insurance.provider} · ${result.insurance.status} · valid until ${result.insurance.validUntil}`}
            />
            <Row label="PUC Certificate" value={result.puc.certificateNumberMasked} />
          </div>
        )}

        <SeoContent />

        <div className="mt-10 text-center text-sm text-slate-500">
          Looking for traffic challans instead? Try our{' '}
          <a href="/echallan-check" className="text-emerald-400 hover:text-emerald-300 underline">e-Challan Check</a> page.
        </div>
       </SideAdLayout>
      </main>

      {showLogin && (
        <LoginModal
          title="Login to check RC details"
          subtitle="Free - just verify with email, WhatsApp, or Google."
          onClose={() => setShowLogin(false)}
          onSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setShowLogin(false);
            runSearch(plate.trim());
          }}
        />
      )}
    </div>
  );
};

const SeoContent: React.FC = () => (
  <div className="mt-16 space-y-10">
    <section>
      <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-emerald-400" /> Why check a vehicle's RC before you buy or drive it
      </h2>
      <p className="text-slate-400 leading-relaxed">
        A vehicle's Registration Certificate (RC) is the official proof of ownership and compliance issued by the
        Regional Transport Office (RTO). Checking it online - by number plate - lets you confirm a vehicle's make,
        model, fuel type, registration validity, insurance status, and Pollution Under Control (PUC) certificate
        before a secondhand purchase, a rental booking, or simply to keep your own records up to date.
      </p>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4">Frequently asked questions</h2>
      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
            <h3 className="font-semibold text-white">{item.q}</h3>
            <p className="text-slate-400 text-sm mt-1.5">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4 py-1.5 border-b border-slate-800 last:border-0">
    <span className="text-slate-400 shrink-0">{label}</span>
    <span className="text-white font-medium sm:text-right break-words">{value}</span>
  </div>
);
