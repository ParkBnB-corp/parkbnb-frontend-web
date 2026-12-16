import React, { useState, useEffect } from 'react';
import { RefreshCw, Smartphone, ShieldAlert, ArrowUpCircle, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { adminApi } from '../services/adminApi';

export const AppUpdateSettingsView: React.FC = () => {
  const [platform, setPlatform] = useState<'ANDROID' | 'IOS'>('ANDROID');
  const [minSupportedVersionCode, setMinSupportedVersionCode] = useState<number>(1);
  const [latestVersionCode, setLatestVersionCode] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<{ success: boolean; message: string } | null>(null);

  const fetchConfig = async (p: 'ANDROID' | 'IOS') => {
    setLoading(true);
    setSaveResult(null);
    try {
      const config = await adminApi.getAppVersionConfig(p);
      setMinSupportedVersionCode(config.minSupportedVersionCode);
      setLatestVersionCode(config.latestVersionCode);
    } catch (err: any) {
      console.warn('[AppUpdateSettingsView] Failed to load config:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig(platform);
  }, [platform]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (latestVersionCode < minSupportedVersionCode) {
      setSaveResult({ success: false, message: 'Latest version code cannot be lower than the minimum supported version code.' });
      return;
    }
    setSaving(true);
    setSaveResult(null);
    try {
      await adminApi.updateAppVersionConfig(platform, minSupportedVersionCode, latestVersionCode);
      setSaveResult({ success: true, message: `Saved. Devices on ${platform} below version code ${minSupportedVersionCode} will now be forced to update.` });
    } catch (err: any) {
      setSaveResult({ success: false, message: err.message || 'Failed to save app update config.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shadow-inner">
            <ArrowUpCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">App Update Gating</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 font-bold uppercase">
                Play In-App Update
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Controls whether the app forces (Immediate) or just suggests (Flexible) an update on launch.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(['ANDROID', 'IOS'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
                platform === p
                  ? 'bg-slate-800 text-sky-400 border-sky-500/30 shadow-sm'
                  : 'text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{p}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/70 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-sm shadow-xl max-w-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-white text-base">{platform} Version Config</h3>
          </div>
          <button
            onClick={() => fetchConfig(platform)}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-sky-400' : ''}`} />
          </button>
        </div>

        {platform === 'IOS' && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            iOS has no in-app update API equivalent to Play Core - these values are stored for future use but the app does not yet act on them for iOS.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Minimum Supported Version Code
            </label>
            <p className="text-[11px] text-slate-500 mb-2">
              Any installed build below this version code is forced to update (Immediate flow) before it can be used.
            </p>
            <input
              type="number"
              min={1}
              value={minSupportedVersionCode}
              onChange={(e) => setMinSupportedVersionCode(parseInt(e.target.value, 10) || 1)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500 transition font-mono"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Latest Version Code
            </label>
            <p className="text-[11px] text-slate-500 mb-2">
              Builds at or above this version code see no prompt. Builds between the two values above get a dismissible update suggestion (Flexible flow).
            </p>
            <input
              type="number"
              min={1}
              value={latestVersionCode}
              onChange={(e) => setLatestVersionCode(parseInt(e.target.value, 10) || 1)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500 transition font-mono"
              required
            />
          </div>

          {saveResult && (
            <div
              className={`p-4 rounded-xl text-xs flex items-center gap-3 border ${
                saveResult.success
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {saveResult.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              )}
              <span>{saveResult.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving || loading}
            className="w-full py-3 px-6 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition duration-200"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save {platform} Update Config</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
