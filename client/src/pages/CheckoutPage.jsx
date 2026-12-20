import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, Loader2, LocateFixed, Lock, MapPin, Truck } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/currency.js';
import { detectLiveLocation } from '../utils/location.js';
import PageTransition from '../components/motion/PageTransition.jsx';

export default function CheckoutPage() {
  const { items, subtotal, shippingFee, total, clearCart } = useCart();
  const { user, liveLocation, saveLocation } = useAuth();

  const savedLoc = user?.location?.displayName ? user.location : liveLocation;

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [locStatus, setLocStatus] = useState('');

  const [email, setEmail] = useState(user?.email || '');
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [notes, setNotes] = useState('');
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: savedLoc?.street || '',
    city: savedLoc?.city || '',
    state: savedLoc?.state || '',
    postalCode: savedLoc?.postalCode || '',
    country: savedLoc?.country || 'India',
  });

  async function handleFillLiveLocation() {
    setLocLoading(true);
    setLocStatus('');
    setError('');
    try {
      const detected = await detectLiveLocation();
      await saveLocation(detected);
      setAddress((prev) => ({
        ...prev,
        street: detected.street || prev.street,
        city: detected.city || prev.city,
        state: detected.state || prev.state,
        postalCode: detected.postalCode || prev.postalCode,
        country: detected.country || prev.country,
      }));
      setLocStatus(`Filled from live location: ${detected.displayName}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLocLoading(false);
    }
  }

  function updateAddr(field, value) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  function handleContinueToPayment(e) {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Please enter a valid email address for order confirmation.');
      return;
    }
    const required = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode'];
    const missing = required.find((f) => !address[f].trim());
    if (missing) {
      setError('Please complete all required shipping fields.');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await api.createOrder({
        items,
        customerEmail: email.trim(),
        shippingAddress: address,
        paymentMethod,
        notes,
      });
      setConfirmedOrder(res.order);
      clearCart();
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (step === 3 && confirmedOrder) {
    return (
      <PageTransition className="container-page py-16 lg:py-24 max-w-2xl">
        <div className="border border-[var(--line)] bg-[var(--surface)]/50 rounded-sm p-8 sm:p-12 text-center">
          <CheckCircle2 className="w-11 h-11 text-[var(--accent)] mx-auto mb-4 stroke-[1.75]" />
          <p className="text-[13px] font-medium text-[var(--accent)] mb-2">
            Order confirmed · {confirmedOrder.orderNumber}
          </p>
          <h1 className="text-[28px] sm:text-[32px] font-medium tracking-[-0.02em] text-[var(--ink)] mb-3">
            Thank you for your order
          </h1>
          <p className="text-[15px] text-[var(--muted)] max-w-md mx-auto mb-8">
            We sent a receipt to <strong className="text-[var(--ink)]">{confirmedOrder.customerEmail}</strong>. Your pieces will ship to {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state}.
          </p>

          <div className="border-t border-b border-[var(--line)] py-5 mb-8 text-left space-y-2 text-[14px]">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Payment method</span>
              <span className="font-medium text-[var(--ink)]">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Order status</span>
              <span className="font-medium text-[var(--accent)]">{confirmedOrder.status}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--line)] text-[15px] font-semibold">
              <span>Total charged</span>
              <span className="tabular-nums">{formatPrice(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/account"
              className="h-11 px-6 bg-[var(--ink)] text-[var(--bg)] hover:bg-[var(--accent)] rounded-sm text-[14px] font-medium inline-flex items-center transition-colors"
            >
              Track order status
            </Link>
            <Link
              to="/shop"
              className="h-11 px-6 border border-[var(--line-strong)] text-[var(--ink)] hover:bg-[var(--surface)] rounded-sm text-[14px] font-medium inline-flex items-center transition-colors"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }

  if (!user) {
    return (
      <PageTransition className="container-page py-20 sm:py-24 text-center max-w-lg">
        <Lock className="w-8 h-8 text-[var(--accent)] mx-auto mb-4 stroke-[1.6]" />
        <h1 className="text-[24px] sm:text-[28px] font-medium tracking-[-0.02em] mb-2">
          Sign in to complete your order
        </h1>
        <p className="text-[15px] text-[var(--muted)] mb-7">
          Please create an account or sign in so we can save your delivery details and track your shipment.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link
            to="/signup?next=%2Fcheckout"
            className="h-11 px-6 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-sm inline-flex items-center justify-center text-[14px] font-medium transition-colors"
          >
            Create account
          </Link>
          <Link
            to="/login?next=%2Fcheckout"
            className="h-11 px-6 border border-[var(--line-strong)] bg-white hover:bg-[var(--surface)] text-[var(--ink)] rounded-sm inline-flex items-center justify-center text-[14px] font-medium transition-colors"
          >
            Sign in
          </Link>
        </div>
      </PageTransition>
    );
  }

  if (items.length === 0) {
    return (
      <PageTransition className="container-page py-24 text-center max-w-lg">
        <h1 className="text-[26px] font-medium mb-3">Your shopping bag is empty</h1>
        <p className="text-[15px] text-[var(--muted)] mb-7">
          Add garments from the catalog before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="h-11 px-6 bg-[var(--ink)] text-[var(--bg)] rounded-sm inline-flex items-center text-[14px] font-medium"
        >
          Browse catalog
        </Link>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="container-page py-10 lg:py-16">
      {/* Progress Steps */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 sm:pb-8 mb-8 sm:mb-10 border-b border-[var(--line)]">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-[14px] text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to shop
        </Link>
        <div className="flex items-center gap-2 sm:gap-3 text-[12px] sm:text-[13px] font-medium">
          <span className={step === 1 ? 'text-[var(--ink)]' : 'text-[var(--accent)]'}>
            1. Shipping
          </span>
          <span className="text-[var(--line-strong)]">/</span>
          <span className={step === 2 ? 'text-[var(--ink)]' : 'text-[var(--muted)]'}>
            2. Payment
          </span>
          <span className="text-[var(--line-strong)]">/</span>
          <span className="text-[var(--muted)]">3. Confirmed</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Form Area */}
        <div className="lg:col-span-7 order-2 lg:order-1">
          {error && (
            <div className="mb-6 px-4 py-3 border border-[var(--clay)]/40 bg-[var(--clay)]/8 text-[var(--clay)] text-[14px] rounded-sm">
              {error}
            </div>
          )}

          {step === 1 ? (
            <motion.form
              key="step-1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleContinueToPayment}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-[24px] sm:text-[26px] font-medium tracking-[-0.02em] mb-1">
                    Shipping details
                  </h1>
                  <p className="text-[14px] text-[var(--muted)]">
                    Enter your address or autofill using your live GPS location.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleFillLiveLocation}
                  disabled={locLoading}
                  className="h-10 px-4 border border-[var(--line-strong)] bg-white hover:bg-[var(--surface)] rounded-sm text-[13px] font-medium text-[var(--ink)] inline-flex items-center justify-center gap-2 shrink-0 transition-colors disabled:opacity-60"
                >
                  {locLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" />
                  ) : (
                    <LocateFixed className="w-4 h-4 text-[var(--accent)]" />
                  )}
                  {locLoading ? 'Detecting…' : 'Use live location'}
                </button>
              </div>

              {locStatus && (
                <div className="px-3.5 py-2.5 bg-[var(--accent)]/10 border border-[var(--accent)]/25 text-[var(--accent)] text-[13px] rounded-sm flex items-center gap-2">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>{locStatus}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-medium mb-1.5">Email address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[15px] outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1.5">Full name</label>
                  <input
                    type="text"
                    required
                    value={address.fullName}
                    onChange={(e) => updateAddr('fullName', e.target.value)}
                    placeholder="Maya Bennett"
                    className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[15px] outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1.5">Phone number</label>
                  <input
                    type="tel"
                    required
                    value={address.phone}
                    onChange={(e) => updateAddr('phone', e.target.value)}
                    placeholder="+1 555 014 8820"
                    className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[15px] outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-medium mb-1.5">Street address</label>
                  <input
                    type="text"
                    required
                    value={address.street}
                    onChange={(e) => updateAddr('street', e.target.value)}
                    placeholder="Street, apartment, suite"
                    className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[15px] outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1.5">City</label>
                  <input
                    type="text"
                    required
                    value={address.city}
                    onChange={(e) => updateAddr('city', e.target.value)}
                    placeholder="Portland"
                    className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[15px] outline-none focus:border-[var(--ink)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">State</label>
                    <input
                      type="text"
                      required
                      value={address.state}
                      onChange={(e) => updateAddr('state', e.target.value)}
                      placeholder="OR"
                      className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[15px] outline-none focus:border-[var(--ink)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">Postal code</label>
                    <input
                      type="text"
                      required
                      value={address.postalCode}
                      onChange={(e) => updateAddr('postalCode', e.target.value)}
                      placeholder="97209"
                      className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[15px] outline-none focus:border-[var(--ink)]"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-medium mb-1.5">
                    Delivery note <span className="text-[var(--muted)] font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gate code, safe drop preference…"
                    className="w-full h-11 px-3.5 bg-white border border-[var(--line-strong)] rounded-sm text-[15px] outline-none focus:border-[var(--ink)]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto h-12 px-8 bg-[var(--ink)] hover:bg-[var(--accent)] text-[var(--bg)] rounded-sm text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
              >
                Continue to payment
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="step-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handlePlaceOrder}
              className="space-y-6"
            >
              <div>
                <h1 className="text-[26px] font-medium tracking-[-0.02em] mb-1">
                  Payment method
                </h1>
                <p className="text-[14px] text-[var(--muted)]">
                  Simulated storefront checkout — no real card is charged.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { id: 'Card', title: 'Credit or Debit Card', desc: 'Visa, Mastercard, Amex' },
                  { id: 'UPI / Bank Transfer', title: 'UPI / Instant Bank Transfer', desc: 'Pay directly via bank app' },
                  { id: 'Cash on Delivery', title: 'Cash on Delivery', desc: 'Settle upon parcel arrival' },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3.5 p-4 border rounded-sm cursor-pointer transition-colors ${
                      paymentMethod === opt.id
                        ? 'border-[var(--ink)] bg-[var(--surface)]/70'
                        : 'border-[var(--line-strong)] bg-white hover:border-[var(--ink)]/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.id}
                      checked={paymentMethod === opt.id}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="mt-1 accent-[var(--accent)]"
                    />
                    <div className="flex-1">
                      <span className="block text-[15px] font-medium text-[var(--ink)]">{opt.title}</span>
                      <span className="block text-[13px] text-[var(--muted)]">{opt.desc}</span>
                    </div>
                    <CreditCard className="w-4 h-4 text-[var(--muted)] mt-1" />
                  </label>
                ))}
              </div>

              <div className="p-4 border border-[var(--line)] bg-[var(--surface)]/60 rounded-sm text-[13px] text-[var(--muted)] flex items-center justify-between gap-4">
                <div>
                  <span className="text-[var(--ink)] font-medium block">Shipping to</span>
                  {address.fullName} · {address.street}, {address.city}, {address.state} {address.postalCode}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-[var(--ink)] underline shrink-0"
                >
                  Edit
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="h-12 px-5 border border-[var(--line-strong)] text-[var(--ink)] hover:bg-[var(--surface)] rounded-sm text-[14px] font-medium"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 sm:flex-initial h-12 px-8 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-sm text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  {submitting ? 'Placing order…' : `Place order — ${formatPrice(total)}`}
                </button>
              </div>
            </motion.form>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5 order-1 lg:order-2 border border-[var(--line)] bg-[var(--surface)]/55 rounded-sm p-5 sm:p-7 space-y-5 lg:sticky lg:top-[92px]">
          <h2 className="text-[16px] font-semibold text-[var(--ink)]">Order summary</h2>

          <ul className="divide-y divide-[var(--line)]">
            {items.map((item) => (
              <li
                key={`${item.productId}::${item.size}::${item.color}`}
                className="py-3.5 flex gap-3.5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 aspect-[3/4] object-cover bg-[var(--surface)] rounded-sm shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-[var(--ink)] leading-snug">
                    {item.name}
                  </p>
                  <p className="text-[13px] text-[var(--muted)] mt-0.5">
                    {item.color} · {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <span className="text-[14px] font-medium tabular-nums">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-3 border-t border-[var(--line)] text-[14px]">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Subtotal</span>
              <span className="text-[var(--ink)] tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--muted)]">
              <span>Standard shipping</span>
              <span className="text-[var(--ink)] tabular-nums">
                {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-[16px] font-semibold text-[var(--ink)] pt-3 border-t border-[var(--line)]">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(total)}</span>
            </div>
          </div>

          <p className="text-[13px] text-[var(--muted)] flex items-center gap-2 pt-1">
            <Truck className="w-4 h-4 text-[var(--accent)] shrink-0" />
            Estimated delivery in 3–5 business days.
          </p>
        </aside>
      </div>
    </PageTransition>
  );
}
