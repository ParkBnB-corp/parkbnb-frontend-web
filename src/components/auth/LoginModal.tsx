import React from 'react';
import { X } from 'lucide-react';
import { ToolsUser } from '../../services/toolsApi';
import { LoginForm } from './LoginForm';

interface Props {
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onSuccess: (user: ToolsUser) => void;
}

// Overlay used by the "search first, log in to reveal full details" pages
// (VehicleRcCheckPage, EchallanCheckPage) - keeps the user on the result
// they just searched for instead of navigating them away to log in.
export const LoginModal: React.FC<Props> = ({ title, subtitle, onClose, onSuccess }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-white transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-white text-center pr-6">{title || 'Log in to view full details'}</h2>
        {subtitle && <p className="text-slate-400 text-sm text-center mt-1.5 mb-6">{subtitle}</p>}
        {!subtitle && <div className="mb-6" />}

        <LoginForm onSuccess={onSuccess} />
      </div>
    </div>
  );
};
