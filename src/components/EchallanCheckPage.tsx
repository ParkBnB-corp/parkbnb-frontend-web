import React, { useState } from 'react';
import { ArrowLeft, FileWarning, Search, ShieldCheck } from 'lucide-react';
import { toolsApi, ToolsUser, ChallanRecord } from '../services/toolsApi';
import { LoginModal } from './auth/LoginModal';
import { SideAdLayout } from './ads/SideAdLayout';
import { useSeoMeta } from '../hooks/useSeoMeta';

const ADSENSE_SLOT_LEFT = (import.meta as any).env?.VITE_ADSENSE_SLOT_CHALLAN_LEFT || '';
const ADSENSE_SLOT_RIGHT = (import.meta as any).env?.VITE_ADSENSE_SLOT_CHALLAN_RIGHT || '';

interface Props {
  onBackToHome: () => void;
}

const FAQS = [
  {
    q: 'What is an e-Challan?',
    a: 'An e-Challan is a digital traffic violation ticket issued by Indian traffic police or RTO-linked enforcement cameras - for offenses like signal jumping, speeding, or parking violations. It can be checked and paid online by vehicle number.',
  },
  {
    q: 'Is checking e-Challan status free?',
    a: 'Yes, completely free. You\'ll be asked to log in (email, WhatsApp, or Google) before we run the lookup - this keeps the service free of spam/bot abuse.',
  },
  {
    q: 'Where does this data come from?',
    a: 'Challan records are sourced from the government traffic enforcement network (NICDC\'s ULIP) and cached briefly for fast repeat lookups.',
  },
  {
    q: 'Can I pay my challan here?',
    a: 'This page only checks status. For now, use the official e-Challan portal (echallan.parivahan.gov.in) or your state\'s traffic police app to pay.',
  },
];

export const EchallanCheckPage: React.FC<Props> = ({ onBackToHome }) => {
  const [user, setUser] = useState<ToolsUser | null>(() => toolsApi.getCurrentUser());
  const [plate, setPlate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ challans: ChallanRecord[]; source: string } | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  useSeoMeta({
    title: 'Check e-Challan Status Online Free - Traffic Fine Lookup by Vehicle Number | ParkBnB India',
    description:
      'Check pending e-Challan traffic fines for any Indian vehicle online, free. Instant results by number plate - see challan count, amount, and status.',
    keywords: 'e-challan check, traffic challan status, check challan online, vehicle challan lookup, echallan parivahan, traffic fine check',
    canonicalPath: '/echallan-check',
  });

  const runSearch = async (cleanPlate: string) => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await toolsApi.lookupChallans(cleanPlate));
    } catch (err: any) {
      setError(err.message || 'Could not fetch challan details for this vehicle.');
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

  const challanCount = result?.challans.length ?? 0;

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
       <SideAdLayout leftSlotId={ADSENSE_SLOT_LEFT} rightSlotId={ADSENSE_SLOT_RIGHT}>
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4">
            <FileWarning className="w-7 h-7 text-amber-400" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">e-Challan Status Check Online</h1>
          <p className="text-slate-400 mt-3 max-w-xl mx-auto">
            Enter any Indian vehicle's number plate to instantly check for pending traffic e-Challans.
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
            <Search className="w-5 h-5" /> {busy ? 'Searching...' : 'Check Challan Status'}
          </button>
        </div>
        {!user && (
          <p className="text-center text-xs text-slate-500 mt-3">Free - you'll be asked to log in (email, WhatsApp, or Google) before results are shown.</p>
        )}

        {error && (
          <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3">{error}</div>
        )}

        {result && (
          <div className="mt-6 rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8">
            {challanCount === 0 ? (
              <p className="text-emerald-400 font-semibold text-center py-4">No pending challans found for this vehicle. 🎉</p>
            ) : (
              <>
                <p className="text-center text-white font-semibold mb-1">
                  {challanCount} pending {challanCount === 1 ? 'challan' : 'challans'} found
                </p>
                <p className="text-center text-xs text-slate-500 uppercase tracking-wide mb-5">Source: {result.source}</p>

                <div className="space-y-3">
                  {result.challans.map((c, i) => (
                    <div key={i} className="rounded-xl bg-slate-800/60 border border-slate-700 p-4 text-sm space-y-1">
                      {Object.entries(c).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-4">
                          <span className="text-slate-400">{k}</span>
                          <span className="text-white font-medium text-right">{String(v)}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        <SeoContent />

        <div className="mt-10 text-center text-sm text-slate-500">
          Looking for a vehicle's registration details instead? Try our{' '}
          <a href="/vehicle-rc-check" className="text-emerald-400 hover:text-emerald-300 underline">Vehicle RC Check</a> page.
        </div>
       </SideAdLayout>
      </main>

      {showLogin && (
        <LoginModal
          title="Login to check challan status"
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
        <ShieldCheck className="w-5 h-5 text-emerald-400" /> Why check your e-Challan status regularly
      </h2>
      <p className="text-slate-400 leading-relaxed">
        Traffic e-Challans are issued automatically by enforcement cameras and traffic police across Indian cities,
        and unpaid challans can accumulate fines, affect vehicle resale, or in some states block RC renewal and
        insurance claims. Checking your vehicle's e-Challan status regularly - by number plate - helps you catch and
        settle fines before they escalate.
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
