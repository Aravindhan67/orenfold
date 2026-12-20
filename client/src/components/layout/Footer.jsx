import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '../../api/client.js';
import OrenfoldLogo from '../brand/OrenfoldLogo.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  async function handleSubscribe(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    setMessage('');
    try {
      const res = await api.subscribeNewsletter(email.trim());
      setStatus('success');
      setMessage(res.message || 'Subscribed.');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMessage(err.message);
    }
  }

  return (
    <footer className="bg-[var(--ink)] text-[var(--bg)] mt-16 sm:mt-24">
      <div className="container-page py-12 sm:py-16 lg:py-20 pb-[max(3rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 sm:pb-14 border-b border-white/15">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-5 max-w-md">
            <OrenfoldLogo tone="light" size="lg" subtext="Everyday Tailored Wear" className="mb-5" />
            <p className="text-[15px] leading-relaxed text-white/75 mb-7">
              Heavyweight organic cotton staples, Italian wool tailoring, and small-batch outerwear cut for long daily wear.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <label htmlFor="footer-email" className="block text-[13px] font-medium text-white/85">
                Seasonal release notes
              </label>
              <div className="flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center border border-white/25 rounded-sm bg-white/5 focus-within:border-white/70 transition-colors overflow-hidden">
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="flex-1 min-w-0 bg-transparent px-4 py-3 text-[14px] text-white placeholder:text-white/45 outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="px-4 py-3 text-[13px] font-medium text-white hover:bg-white/10 inline-flex items-center justify-center gap-1.5 shrink-0 border-t min-[380px]:border-t-0 min-[380px]:border-l border-white/15 transition-colors"
                >
                  {status === 'success' ? (
                    <>
                      <Check className="w-4 h-4" /> Joined
                    </>
                  ) : (
                    <>
                      Subscribe <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
              {message && (
                <p
                  className={`text-[13px] ${
                    status === 'error' ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {message}
                </p>
              )}
            </form>
          </div>

          {/* Directory Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 lg:pl-12">
            <div>
              <h3 className="text-[13px] font-semibold text-white/95 mb-4">Collection</h3>
              <ul className="space-y-2.5 text-[14px] text-white/70">
                <li>
                  <Link to="/shop" className="hover:text-white transition-colors">
                    Shop all pieces
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Outerwear" className="hover:text-white transition-colors">
                    Outerwear
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Tops" className="hover:text-white transition-colors">
                    Tees & shirting
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Knitwear" className="hover:text-white transition-colors">
                    Knitwear
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Bottoms" className="hover:text-white transition-colors">
                    Trousers
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-semibold text-white/95 mb-4">Customer care</h3>
              <ul className="space-y-2.5 text-[14px] text-white/70">
                <li>
                  <Link to="/checkout" className="hover:text-white transition-colors">
                    Checkout & shipping
                  </Link>
                </li>
                <li>
                  <Link to="/account" className="hover:text-white transition-colors">
                    Order tracking
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Accessories" className="hover:text-white transition-colors">
                    Care & accessories
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Dresses" className="hover:text-white transition-colors">
                    Dresses
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-semibold text-white/95 mb-4">Account</h3>
              <ul className="space-y-2.5 text-[14px] text-white/70">
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-white transition-colors">
                    Create account
                  </Link>
                </li>
                <li className="text-white/55 text-[13px] pt-2 leading-relaxed">
                  Mercer District, Portland
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-white/55">
          <p>© {new Date().getFullYear()} Orenfold Apparel. Built on MERN stack.</p>
          <p>Free Express Shipping over ₹1,999 · 7-day easy exchanges</p>
        </div>
      </div>
    </footer>
  );
}
