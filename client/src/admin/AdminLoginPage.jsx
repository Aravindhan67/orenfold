import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import OrenfoldLogo from '../components/brand/OrenfoldLogo.jsx';

export default function AdminLoginPage() {
  const { user, isAdmin, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedIn = await login(email.trim(), password);
      if (signedIn.role !== 'admin') {
        setError('This account is a customer account. Please sign in with an admin account.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[#161513] text-[#f6f4ef] flex flex-col justify-between p-4 sm:p-8">
      <div className="flex items-center justify-between max-w-[1160px] w-full mx-auto">
        <OrenfoldLogo tone="light" size="md" subtext="Admin Console" />
        <Link
          to="/"
          className="text-[13px] text-white/70 hover:text-white inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to store
        </Link>
      </div>

      <div className="w-full max-w-[420px] mx-auto my-10 bg-[#f6f4ef] text-[#181715] rounded-sm p-6 sm:p-9 border border-white/10">
        <div className="w-10 h-10 rounded-sm bg-[#3a4638] text-white inline-flex items-center justify-center mb-5">
          <ShieldCheck className="w-5 h-5" />
        </div>

        <h1 className="text-[24px] font-medium tracking-[-0.02em] leading-tight">
          Admin Console Sign in
        </h1>
        <p className="text-[14px] text-[var(--muted)] mt-1.5 mb-6">
          Dedicated access for store owners to manage inventory, orders, and customers.
        </p>

        {user && !isAdmin && (
          <div className="mb-5 px-3.5 py-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-[13px] rounded-sm">
            Currently signed in as <strong>{user.email}</strong> (customer). Sign in below with an admin account to continue.
          </div>
        )}

        {error && (
          <div className="mb-5 px-3.5 py-2.5 border border-[var(--clay)]/40 bg-[var(--clay)]/8 text-[var(--clay)] text-[13px] rounded-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-[13px] font-medium mb-1.5">
              Admin email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@orenfold.example"
              className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[14px] outline-none focus:border-[var(--ink)]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[13px] font-medium mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full h-11 pl-3.5 pr-11 bg-white border border-[var(--line-strong)] rounded-sm text-[14px] outline-none focus:border-[var(--ink)]"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-0 top-0 bottom-0 w-11 inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)]"
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-[#161513] hover:bg-[#3a4638] text-white rounded-sm text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying…
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Sign in to Admin
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[var(--line)] flex items-center justify-between gap-3">
          <span className="text-[12px] text-[var(--muted)]">Demo owner login</span>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@orenfold.example');
              setPassword('admin123');
            }}
            className="h-8 px-3 border border-[var(--line-strong)] bg-white hover:bg-[var(--surface)] rounded-sm text-[12.5px] font-medium transition-colors"
          >
            Fill Admin Credentials
          </button>
        </div>
      </div>

      <p className="text-center text-[12px] text-white/40 max-w-[1160px] mx-auto">
        Restricted workspace · Orenfold Clothing Operations
      </p>
    </div>
  );
}
