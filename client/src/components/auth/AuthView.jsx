import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  LocateFixed,
  MapPin,
  Package,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { detectLiveLocation } from '../../utils/location.js';
import PageTransition from '../motion/PageTransition.jsx';
import SlidingTabs from '../motion/SlidingTabs.jsx';
import OrenfoldLogo from '../brand/OrenfoldLogo.jsx';

export default function AuthView({ initialMode = 'login', redirectTo = '/account' }) {
  const { login, register, liveLocation, saveLocation } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextTarget = searchParams.get('next');
  const destination = nextTarget && nextTarget.startsWith('/') ? nextTarget : redirectTo;

  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(liveLocation || null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  useEffect(() => {
    if (liveLocation && !selectedLocation) {
      setSelectedLocation(liveLocation);
    }
  }, [liveLocation, selectedLocation]);

  function handleTabChange(nextMode) {
    setMode(nextMode);
    setError('');
    setLocError('');
    const qs = nextTarget ? `?next=${encodeURIComponent(nextTarget)}` : '';
    if (nextMode === 'login') {
      navigate(`/login${qs}`, { replace: true });
    } else {
      navigate(`/signup${qs}`, { replace: true });
    }
  }

  async function handleDetectLocation() {
    setLocLoading(true);
    setLocError('');
    try {
      const detected = await detectLiveLocation();
      setSelectedLocation(detected);
      await saveLocation(detected);
    } catch (err) {
      setLocError(err.message);
    } finally {
      setLocLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (form.name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      const phoneDigits = form.phone.replace(/\D/g, '');
      if (phoneDigits.length < 10) {
        setError('Please enter a valid mobile number (at least 10 digits).');
        return;
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      let signedInUser;
      if (mode === 'login') {
        signedInUser = await login(form.email.trim(), form.password);
      } else {
        signedInUser = await register({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
          location: selectedLocation,
        });
      }
      if (signedInUser?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(destination, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageTransition className="container-page py-8 sm:py-12 lg:py-16">
      <div className="max-w-[1040px] mx-auto grid grid-cols-1 lg:grid-cols-12 border border-[var(--line)] bg-white rounded-sm overflow-hidden shadow-[0_8px_40px_rgba(24,23,21,0.04)]">
        {/* Left Editorial Campaign Panel (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 relative bg-[#22211e] text-[#f6f4ef] flex-col justify-between p-10 min-h-[620px]">
          <img
            src="/images/prod-wool-overcoat-charcoal.jpg"
            alt="Orenfold tailored deep charcoal wool overcoat"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25"
          />

          <div className="relative z-10">
            <Link to="/" aria-label="Orenfold home">
              <OrenfoldLogo tone="light" size="md" subtext="Apparel Studio" />
            </Link>
          </div>

          <div className="relative z-10 space-y-5">
            <h2 className="text-[26px] font-medium leading-[1.18] tracking-[-0.02em]">
              {mode === 'login'
                ? 'Welcome back to your wardrobe'
                : 'Faster checkout and order tracking'}
            </h2>
            <ul className="space-y-3 text-[13.5px] text-white/85">
              <li className="flex items-center gap-2.5">
                <Package className="w-4 h-4 text-white/90 shrink-0" />
                Free express shipping on orders over ₹1,999
              </li>
              <li className="flex items-center gap-2.5">
                <RotateCcw className="w-4 h-4 text-white/90 shrink-0" />
                Easy 30-day unworn returns & exchanges
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-white/90 shrink-0" />
                One-tap live delivery location autofill
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-white/90 shrink-0" />
                Live status updates from packing to doorstep
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 px-5 py-8 sm:px-10 sm:py-12 flex flex-col justify-center bg-[var(--bg)]/45">
          <div className="w-full max-w-[420px] mx-auto">
            <div className="mb-6">
              <p className="text-[12px] font-medium text-[var(--clay)] mb-1.5">
                {mode === 'login' ? 'Member Access' : 'New Account'}
              </p>
              <h1 className="text-[26px] sm:text-[30px] font-medium tracking-[-0.025em] text-[var(--ink)] leading-tight">
                {mode === 'login' ? 'Sign in to Orenfold' : 'Create your account'}
              </h1>
              <p className="text-[14px] text-[var(--muted)] mt-1.5">
                {mode === 'login'
                  ? 'Access your saved address, order history, and studio tools.'
                  : 'Save your delivery location once for quick checkout every time.'}
              </p>
            </div>

            <SlidingTabs
              tabs={[
                { value: 'login', label: 'Sign in' },
                { value: 'register', label: 'Create account' },
              ]}
              activeTab={mode}
              onChange={handleTabChange}
              layoutId="auth-page-mode-tab"
              className="mb-6 bg-[var(--surface)] p-1 rounded-sm"
            />

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mb-5 px-3.5 py-2.5 border border-[var(--clay)]/40 bg-[var(--clay)]/8 text-[var(--clay)] text-[13.5px] rounded-sm"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="auth-name" className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                      Full name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Aravindhan T"
                      className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 outline-none focus:border-[var(--ink)] transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-phone" className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                      Mobile number <span className="text-[var(--clay)]">*</span>
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 outline-none focus:border-[var(--ink)] transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@domain.com"
                  className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 outline-none focus:border-[var(--ink)] transition-colors"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder={mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'}
                    className="w-full h-11 pl-3.5 pr-11 bg-white border border-[var(--line-strong)] rounded-sm text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 outline-none focus:border-[var(--ink)] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-0 top-0 bottom-0 w-11 inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <>
                  <div>
                    <label htmlFor="auth-confirm" className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                      Confirm password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-confirm"
                        type={showConfirm ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={form.confirmPassword}
                        onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                        placeholder="Re-enter your password"
                        className="w-full h-11 pl-3.5 pr-11 bg-white border border-[var(--line-strong)] rounded-sm text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)]/60 outline-none focus:border-[var(--ink)] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((s) => !s)}
                        className="absolute right-0 top-0 bottom-0 w-11 inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)]"
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Live Location Capture */}
                  <div className="p-3.5 rounded-sm border border-[var(--line)] bg-[var(--surface)]/75 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[var(--ink)] truncate">
                            {selectedLocation?.displayName
                              ? selectedLocation.displayName
                              : 'Delivery location (optional)'}
                          </p>
                          {selectedLocation?.postalCode && (
                            <p className="text-[12px] text-[var(--muted)] truncate">
                              {[selectedLocation.street, selectedLocation.postalCode]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleDetectLocation}
                        disabled={locLoading}
                        className="h-8 px-3 rounded-sm border border-[var(--line-strong)] bg-white text-[12px] font-medium text-[var(--ink)] hover:bg-[var(--surface)] inline-flex items-center gap-1.5 shrink-0 transition-colors disabled:opacity-60"
                      >
                        {locLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : selectedLocation ? (
                          <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                        ) : (
                          <LocateFixed className="w-3.5 h-3.5" />
                        )}
                        {locLoading ? 'Detecting…' : selectedLocation ? 'Update' : 'Use live location'}
                      </button>
                    </div>
                    {locError && (
                      <p className="text-[12px] text-[var(--clay)]">{locError}</p>
                    )}
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[var(--ink)] hover:bg-[var(--accent)] text-[var(--bg)] rounded-sm text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                  </>
                ) : (
                  <>
                    {mode === 'login' ? 'Sign in' : 'Create account'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Mode Link */}
            <p className="text-[13px] text-[var(--muted)] text-center mt-5">
              {mode === 'login' ? (
                <>
                  New to Orenfold?{' '}
                  <button
                    type="button"
                    onClick={() => handleTabChange('register')}
                    className="text-[var(--ink)] font-medium underline underline-offset-4"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => handleTabChange('login')}
                    className="text-[var(--ink)] font-medium underline underline-offset-4"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>

            {/* Compact Demo Quick-Fill (Customer only — Admin signs in via /admin/login) */}
            {mode === 'login' && (
              <div className="mt-7 pt-5 border-t border-[var(--line)] flex items-center justify-between gap-3">
                <p className="text-[12px] font-medium text-[var(--muted)]">
                  Try demo customer account
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      email: 'maya@orenfold.example',
                      password: 'customer123',
                    }))
                  }
                  className="h-9 px-3.5 border border-[var(--line-strong)] bg-white rounded-sm text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface)] transition-colors"
                >
                  Fill Customer
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
