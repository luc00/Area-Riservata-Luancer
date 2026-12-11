import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { DESKTOP_BACKDROP_IMAGE } from '../data/desktopFolders';
import { ALLOWED_OWNER_EMAIL, supabase } from '../lib/supabaseClient';

interface AccessGateProps {
  onAuthenticated: (email: string) => void;
  externalError?: string;
}

export const AccessGate: React.FC<AccessGateProps> = ({
  onAuthenticated,
  externalError,
}) => {
  const [email, setEmail] = useState(ALLOWED_OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const displayedError = error || externalError || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Inserisci email e password per accedere all’Area Riservata.');
      return;
    }

    if (normalizedEmail !== ALLOWED_OWNER_EMAIL) {
      setError('Accesso non autorizzato: area riservata esclusivamente al titolare.');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (authError) {
        setError(
          authError.message.includes('Invalid login credentials')
            ? 'Credenziali non valide. Controlla email e password.'
            : authError.message
        );
        return;
      }

      if (data.user?.email?.toLowerCase() !== ALLOWED_OWNER_EMAIL) {
        await supabase.auth.signOut();
        setError('Accesso non autorizzato per questo account.');
        return;
      }

      onAuthenticated(data.user.email.toLowerCase());
    } catch {
      setError('Errore di connessione durante la verifica delle credenziali. Riprova.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F1F1EF] flex items-center justify-center p-4 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center"
      >
        <img
          src={DESKTOP_BACKDROP_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-75 blur-[3px] scale-105 select-none"
        />
        <div className="absolute inset-0 bg-white/35" />
      </div>

      <div className="relative z-10 w-full max-w-md bg-white/85 backdrop-blur-xl border border-white/80 shadow-[0_24px_60px_rgba(0,0,0,0.14)] rounded-[12px] p-6 sm:p-8">
        <div className="border-b border-black/10 pb-4">
          <div className="font-display text-2xl font-semibold tracking-[0.06em] text-[#111111]">
            LUANCER <span className="text-[#5F745C]">&amp; CO.</span>
          </div>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B6059]">
            Area Riservata · Accesso Titolare
          </p>
        </div>

        <p className="mt-4 text-xs text-[#4A4E48] leading-relaxed">
          Accesso privato per{' '}
          <span className="font-semibold text-[#111111]">{ALLOWED_OWNER_EMAIL}</span>.
          Accedi per aprire la scrivania gestionale sincronizzata con{' '}
          <span className="font-semibold text-[#111111]">luancerco.it</span>.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="gate-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A4E48] mb-1.5"
            >
              Nome utente
            </label>
            <input
              id="gate-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[6px] text-sm text-[#111111]"
            />
          </div>

          <div>
            <label
              htmlFor="gate-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A4E48] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="gate-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Inserisci la tua password"
                className="w-full min-h-[44px] pl-3 pr-11 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[6px] text-sm text-[#111111]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Nascondi password' : 'Mostra password'}
                className="absolute right-0 top-0 h-full min-w-[44px] flex items-center justify-center text-[#5B6059] hover:text-[#111111] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {displayedError && (
            <p role="alert" className="text-xs text-[#9E2A2B] font-medium">
              {displayedError}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full min-h-[48px] bg-[#111111] hover:bg-[#262626] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-[6px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isLoading ? 'Verifica in corso...' : 'Accedi all’Area Riservata'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
