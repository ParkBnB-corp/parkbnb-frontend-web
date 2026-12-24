import React, { useState } from 'react';
import { ArrowLeft, Car, Search, ShieldCheck } from 'lucide-react';
import { useSeoMeta } from '../hooks/useSeoMeta';

interface Props {
  onBackToHome: () => void;
}

// Demo/evaluation page - takes chassis + engine number and returns a fixed
// mock result (no live backend call). Matches the exact field shape of a
// vendor RC-by-chassis-and-engine lookup, without naming any vendor.
interface MockRcResult {
  rcRegnNo: string;
  rcMakerDesc: string;
  rcMakerModel: string;
  rcVhClassDesc: string;
  rcVhType: string;
  rcFuelDesc: string;
  rcColor: string;
  rcRegnDt: string;
  rcManuMonthYr: string;
  rcPurchaseDt: string;
  rcSaleAmt: string;
  rcSeatCap: string;
  rcNoCyl: string;
  rcUnldWt: string;
  rcWheelbase: string;
  rcBodyTypeDesc: string;
  rcStatus: string;
  rcFitUpto: string;
  rcTaxUpto: string;
  rcPuccUpto: string;
  rcInsuranceComp: string;
  rcInsurancePolicyNo: string;
  rcInsuranceUpto: string;
  rcFinancer: string;
  rcRegisteredAt: string;
}

const MOCK_RESULT: MockRcResult = {
  rcRegnNo: 'UP32NY5563',
  rcMakerDesc: 'MARUTI SUZUKI INDIA LTD',
  rcMakerModel: 'G VITARA SMART HYBRID SIGMA',
  rcVhClassDesc: 'Motor Car',
  rcVhType: 'N',
  rcFuelDesc: 'PETROL/HYBRID',
  rcColor: 'PRME CELESTIAL BLUE',
  rcRegnDt: '06-Nov-2023',
  rcManuMonthYr: '10/2023',
  rcPurchaseDt: '31-Oct-2023',
  rcSaleAmt: '1070000.0',
  rcSeatCap: '5',
  rcNoCyl: '4',
  rcUnldWt: '1150',
  rcWheelbase: '2600',
  rcBodyTypeDesc: 'RIGID (PASSENGER CAR)',
  rcStatus: 'ACTIVE',
  rcFitUpto: '05-Nov-2038',
  rcTaxUpto: '05-Nov-2038',
  rcPuccUpto: '13-Aug-2026',
  rcInsuranceComp: 'SBI GENERAL INS CO LTD',
  rcInsurancePolicyNo: '177974/N0003107554',
  rcInsuranceUpto: '30-Oct-2026',
  rcFinancer: 'STATE BANK OF INDIA',
  rcRegisteredAt: 'TRANS GOMTI ARTO LUCKNOW (UP321),Uttar Pradesh',
};

const RESULT_ROWS: Array<[keyof MockRcResult, string]> = [
  ['rcRegnNo', 'Registration Number'],
  ['rcMakerDesc', 'Maker'],
  ['rcMakerModel', 'Model'],
  ['rcVhClassDesc', 'Vehicle Class'],
  ['rcVhType', 'Vehicle Type'],
  ['rcFuelDesc', 'Fuel Type'],
  ['rcColor', 'Color'],
  ['rcRegnDt', 'Registration Date'],
  ['rcManuMonthYr', 'Manufacture Month/Year'],
  ['rcPurchaseDt', 'Purchase Date'],
  ['rcSaleAmt', 'Sale Amount'],
  ['rcSeatCap', 'Seating Capacity'],
  ['rcNoCyl', 'No. of Cylinders'],
  ['rcUnldWt', 'Unladen Weight (kg)'],
  ['rcWheelbase', 'Wheelbase (mm)'],
  ['rcBodyTypeDesc', 'Body Type'],
  ['rcStatus', 'RC Status'],
  ['rcFitUpto', 'Fitness Valid Upto'],
  ['rcTaxUpto', 'Tax Valid Upto'],
  ['rcPuccUpto', 'PUCC Valid Upto'],
  ['rcInsuranceComp', 'Insurance Company'],
  ['rcInsurancePolicyNo', 'Insurance Policy No.'],
  ['rcInsuranceUpto', 'Insurance Valid Upto'],
  ['rcFinancer', 'Financer'],
  ['rcRegisteredAt', 'Registered At'],
];

export const VehicleRcV2Page: React.FC<Props> = ({ onBackToHome }) => {
  const [chassisNumber, setChassisNumber] = useState('');
  const [engineLast5, setEngineLast5] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MockRcResult | null>(null);

  useSeoMeta({
    title: 'Verify Vehicle to Prevent Fraud | ParkBnB India',
    description: 'Verify a vehicle by its chassis number and engine number before you buy - reveals the real registered number plate.',
    canonicalPath: '/vehicle-rc-v2',
  });

  const handleSearch = () => {
    if (!chassisNumber.trim() || !engineLast5.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    // Mock lookup - no live backend call. Fixed sample result regardless of input.
    setTimeout(() => {
      setResult(MOCK_RESULT);
      setBusy(false);
    }, 600);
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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
            <Car className="w-7 h-7 text-emerald-400" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">Verify Vehicle to Prevent Fraud</h1>
          <p className="text-slate-400 mt-3 max-w-xl mx-auto">
            Enter the chassis number and the last 5 digits of the engine number stamped on the vehicle. We'll show
            you the full registered vehicle details, including its real number plate, so you can confirm it matches
            what the seller is showing you before you buy.
          </p>
        </div>

        <div className="rounded-3xl bg-amber-400/10 border border-amber-400/30 p-4 flex items-start gap-3 mb-6">
          <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-amber-200/90 text-sm">
            A vehicle's chassis and engine numbers can't be faked as easily as a number plate. Checking them here
            reveals the real registration - catching cases where a switched or fake plate is being used to hide a
            vehicle's true identity.
          </p>
        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
              Chassis Number
            </label>
            <input
              type="text"
              value={chassisNumber}
              onChange={(e) => setChassisNumber(e.target.value.toUpperCase())}
              placeholder="e.g. MBJTYKL1SPK188136"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-4 py-3.5 text-white placeholder-slate-500 uppercase tracking-wide focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
              Engine Number (Last 5 Digits)
            </label>
            <input
              type="text"
              value={engineLast5}
              onChange={(e) => setEngineLast5(e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 5))}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="e.g. 62242"
              maxLength={5}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-4 py-3.5 text-white placeholder-slate-500 uppercase tracking-wide focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={busy || !chassisNumber.trim() || !engineLast5.trim()}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-6 py-3.5 rounded-xl transition"
          >
            <Search className="w-5 h-5" /> {busy ? 'Searching...' : 'Verify Vehicle'}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3">{error}</div>
        )}

        {result && (
          <div className="mt-6 rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-2 text-sm">
            {RESULT_ROWS.map(([key, label]) => (
              <Row key={key} label={label} value={result[key]} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4 py-1.5 border-b border-slate-800 last:border-0">
    <span className="text-slate-400 shrink-0">{label}</span>
    <span className="text-white font-medium sm:text-right break-words">{value}</span>
  </div>
);
