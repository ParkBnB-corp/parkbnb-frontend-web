import React, { useEffect, useRef, useState } from 'react';
import { Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { toolsApi, ToolsUser } from '../../services/toolsApi';

const GOOGLE_WEB_CLIENT_ID = '472991196353-1ei8qbot0ut2161spnj896gm10q7s42p.apps.googleusercontent.com';

declare global {
  interface Window {
    google?: any;
  }
}

type LoginTab = 'email' | 'whatsapp' | 'google';
type OtpTab = 'email' | 'whatsapp';

interface OtpFormState {
  identifier: string;
  otp: string;
  otpSent: boolean;
}

const EMPTY_OTP_FORM: OtpFormState = { identifier: '', otp: '', otpSent: false };

interface Props {
  onSuccess: (user: ToolsUser) => void;
}

// Shared login UI (Email/WhatsApp OTP + Google) used both standalone
// (ToolsPage) and inside a modal overlay (VehicleRcCheckPage, EchallanCheckPage
// - the "search first, log in to reveal full details" pattern).
export const LoginForm: React.FC<Props> = ({ onSuccess }) => {
  const [tab, setTab] = useState<LoginTab>('email');
  // Keyed per login method, not per-render, so switching tabs to peek at
  // Google (or just to compare) never wipes OTP progress already in flight
  // on another tab - each of Email/WhatsApp remembers its own state.
  const [otpForms, setOtpForms] = useState<Record<OtpTab, OtpFormState>>({
    email: { ...EMPTY_OTP_FORM },
    whatsapp: { ...EMPTY_OTP_FORM },
  });
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const googleButtonRef = useRef<HTMLDivElement>(null);

  const currentForm = tab === 'email' || tab === 'whatsapp' ? otpForms[tab] : EMPTY_OTP_FORM;
  const updateCurrentForm = (patch: Partial<OtpFormState>) => {
    if (tab !== 'email' && tab !== 'whatsapp') return;
    setOtpForms((prev) => ({ ...prev, [tab]: { ...prev[tab], ...patch } }));
  };

  // Google Identity Services - only needed once the user picks that tab.
  useEffect(() => {
    if (tab !== 'google') return;

    function renderButton() {
      if (!window.google || !googleButtonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_WEB_CLIENT_ID,
        callback: async (response: { credential: string }) => {
          setAuthBusy(true);
          setAuthError(null);
          try {
            const loggedInUser = await toolsApi.loginWithGoogle(response.credential);
            onSuccess(loggedInUser);
          } catch (err: any) {
            setAuthError(err.message || 'Google sign-in failed');
          } finally {
            setAuthBusy(false);
          }
        },
      });
      // GIS renderButton only accepts a fixed pixel width, not "100%" - on a
      // narrow phone, a flat 280px would overflow the login modal/card
      // padding. ~80px covers the modal's outer + card padding on mobile.
      const safeWidth = Math.max(220, Math.min(window.innerWidth - 80, 280));
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'outline',
        size: 'large',
        width: safeWidth,
      });
    }

    if (window.google) {
      renderButton();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderButton;
    document.head.appendChild(script);
  }, [tab]);

  const switchTab = (nextTab: LoginTab) => {
    setTab(nextTab);
    setAuthError(null);
  };

  const handleSendOtp = async () => {
    if (tab !== 'email' && tab !== 'whatsapp') return;
    const identifier = currentForm.identifier.trim();
    setAuthBusy(true);
    setAuthError(null);
    try {
      if (tab === 'email') {
        await toolsApi.requestEmailOtp(identifier);
      } else {
        await toolsApi.requestWhatsappOtp(identifier);
      }
      updateCurrentForm({ otpSent: true });
    } catch (err: any) {
      setAuthError(err.message || 'Could not send OTP');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (tab !== 'email' && tab !== 'whatsapp') return;
    const { identifier, otp } = currentForm;
    setAuthBusy(true);
    setAuthError(null);
    try {
      const loggedInUser =
        tab === 'email'
          ? await toolsApi.verifyEmailOtp(identifier.trim(), otp.trim())
          : await toolsApi.verifyWhatsappOtp(identifier.trim(), otp.trim());
      onSuccess(loggedInUser);
    } catch (err: any) {
      setAuthError(err.message || 'Invalid or expired OTP');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 rounded-xl bg-slate-800/60 p-1">
        {([
          { key: 'email', label: 'Email', icon: Mail },
          { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
          { key: 'google', label: 'Google', icon: ShieldCheck },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => switchTab(key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold transition ${
              tab === key ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {authError && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3">{authError}</div>
      )}

      {tab === 'google' ? (
        // Distinct `key` vs. the form branch below forces React to fully
        // unmount/remount rather than reuse this <div> across tab switches -
        // without it, Google Identity Services' button (a real iframe it
        // inserts outside React's tracking) never gets removed when switching
        // tabs, since React only patches elements it recognizes as "the same
        // node" and leaves foreign DOM content sitting on top of whatever
        // renders next.
        <div key="google-login" className="flex flex-col items-center gap-3 py-4">
          <div ref={googleButtonRef} />
          {authBusy && <p className="text-slate-400 text-sm">Signing you in...</p>}
        </div>
      ) : (
        <div key="otp-login" className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
              {tab === 'email' ? 'Email address' : 'Phone number'}
            </label>
            {tab === 'email' ? (
              <input
                type="email"
                value={currentForm.identifier}
                onChange={(e) => updateCurrentForm({ identifier: e.target.value })}
                disabled={currentForm.otpSent}
                placeholder="yourname@email.com"
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 disabled:opacity-60"
              />
            ) : (
              <div className="flex items-center rounded-xl bg-slate-800 border border-slate-700 focus-within:border-emerald-500 overflow-hidden">
                <span className="px-4 py-3 text-slate-400 font-medium border-r border-slate-700 select-none">+91</span>
                <input
                  type="tel"
                  value={currentForm.identifier}
                  onChange={(e) => updateCurrentForm({ identifier: e.target.value })}
                  disabled={currentForm.otpSent}
                  placeholder="10-digit mobile number"
                  className="flex-1 min-w-0 bg-transparent px-4 py-3 text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
                />
              </div>
            )}
            {tab === 'whatsapp' && (
              <p className="mt-1.5 text-xs text-slate-500">Indian numbers only for now - 10 digits, no country code.</p>
            )}
          </div>

          {currentForm.otpSent && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                Enter the 6-digit OTP
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={currentForm.otp}
                onChange={(e) => updateCurrentForm({ otp: e.target.value })}
                placeholder="123456"
                className="w-full rounded-xl bg-slate-800 border border-slate-700 px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 tracking-[0.3em] text-center"
              />
            </div>
          )}

          <button
            onClick={currentForm.otpSent ? handleVerifyOtp : handleSendOtp}
            disabled={authBusy || !currentForm.identifier.trim() || (currentForm.otpSent && !currentForm.otp.trim())}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition"
          >
            {authBusy ? 'Please wait...' : currentForm.otpSent ? 'Verify & Continue' : 'Send OTP'}
          </button>

          {currentForm.otpSent && (
            <button onClick={() => updateCurrentForm({ otpSent: false })} className="w-full text-slate-400 hover:text-white text-sm transition">
              Use a different {tab === 'email' ? 'email' : 'number'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
