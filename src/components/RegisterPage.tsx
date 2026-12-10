import React, { useState } from 'react';
import {
  Car,
  ArrowLeft,
  Sparkles,
  User,
  Mail,
  Phone,
  MapPin,
  IndianRupee,
  CheckCircle2,
  Clock,
} from 'lucide-react';

interface Props {
  onBackToHome?: () => void;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  city: string;
}

const EMPTY_FORM: FormState = { name: '', email: '', phone: '', city: '' };

export const RegisterPage: React.FC<Props> = ({ onBackToHome }) => {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleHomeClick = (e: React.MouseEvent) => {
    if (onBackToHome) {
      e.preventDefault();
      onBackToHome();
    }
  };

  const handleChange = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handlePayNow = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.phone.replace(/\D/g, '').length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    // Nothing here is sent to a server or saved anywhere - this is a
    // placeholder flow until the real payment gateway is integrated.
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a
            href="/"
            onClick={handleHomeClick}
            className="flex items-center gap-3 text-white hover:opacity-90 transition-opacity"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-extrabold shadow-sm">
              <Car className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <span className="font-bold text-base text-white tracking-tight">ParkBnB India</span>
              <p className="text-[10px] text-slate-400 font-medium">Early Access Registration</p>
            </div>
          </a>

          <a
            href="/"
            onClick={handleHomeClick}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors border border-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="space-y-4 text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Early Access Program</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Reserve Your Early Access Spot
          </h1>

          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
            Register your interest below to get priority access to ParkBnB India as we roll out new
            cities and host features.
          </p>
        </div>

        {submitted ? (
          <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/80 border border-emerald-500/30 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">Thanks, {form.name.split(' ')[0]}!</h2>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
                We've recorded your response. We're still integrating our payment gateway — once it's
                live, our team will reach out to {form.email} to complete your Early Access registration.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>We typically get back within 24-48 hours</span>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handlePayNow}
            className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-5"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-emerald-400" /> Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Your full name"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-400" /> Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="yourname@email.com"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" /> Mobile Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="10-digit mobile number"
                maxLength={10}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" /> City
              </label>
              <input
                type="text"
                value={form.city}
                onChange={handleChange('city')}
                placeholder="e.g. Bengaluru"
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition-all shadow-xl shadow-emerald-500/25 active:scale-98"
            >
              <IndianRupee className="w-4 h-4" />
              <span>Pay Now — ₹100 Early Access Fee</span>
            </button>

            <p className="text-[11px] text-slate-500 text-center">
              Payment integration is coming soon. Submitting this form just reserves your spot — no
              payment is collected yet.
            </p>
          </form>
        )}
      </main>

      {/* Footer */}
      <footer className="py-10 bg-slate-950 text-slate-500 text-xs border-t border-slate-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300 font-semibold">ParkBnB India</span>
            <span>•</span>
            <span>© 2026 All rights reserved</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="/" onClick={handleHomeClick} className="hover:text-slate-300 transition-colors">
              Home
            </a>
            <a href="mailto:support@parkbnb.space" className="text-emerald-400 hover:underline">
              support@parkbnb.space
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
