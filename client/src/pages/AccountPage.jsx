import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, LocateFixed, LogOut, MapPin, Package } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPrice } from '../utils/currency.js';
import { detectLiveLocation } from '../utils/location.js';
import AuthView from '../components/auth/AuthView.jsx';
import PageTransition from '../components/motion/PageTransition.jsx';

const STATUS_STEPS = ['Placed', 'Packing', 'Shipped', 'Delivered'];

export default function AccountPage() {
  const { user, loading: authLoading, logout, liveLocation, saveLocation } = useAuth();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [locLoading, setLocLoading] = useState(false);
  const [locMessage, setLocMessage] = useState('');
  const [locError, setLocError] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [orderMessage, setOrderMessage] = useState('');
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    if (!user) return;
    setOrdersLoading(true);
    api
      .getMyOrders()
      .then((res) => setOrders(res.orders))
      .finally(() => setOrdersLoading(false));
  }, [user]);

  async function handleUpdateLocation() {
    setLocLoading(true);
    setLocMessage('');
    setLocError('');
    try {
      const detected = await detectLiveLocation();
      await saveLocation(detected);
      setLocMessage(`Location updated to ${detected.displayName}.`);
    } catch (err) {
      setLocError(err.message);
    } finally {
      setLocLoading(false);
    }
  }

  async function handleCancelOrder(orderId) {
    setCancellingId(orderId);
    setOrderMessage('');
    setOrderError('');
    try {
      const res = await api.cancelMyOrder(orderId);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      setOrderMessage(`Order ${res.order.orderNumber} has been cancelled.`);
      setConfirmCancelId(null);
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  if (authLoading) {
    return <div className="container-page py-20 text-[var(--muted)]">Loading account…</div>;
  }

  if (!user) {
    return <AuthView initialMode="login" redirectTo="/account" />;
  }

  const activeLocation = user.location?.displayName ? user.location : liveLocation;

  return (
    <PageTransition className="container-page py-10 sm:py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[var(--line)] mb-8">
        <div>
          <p className="text-[13px] text-[var(--muted)] mb-1">Signed in as {user.email}</p>
          <h1 className="text-[clamp(1.8rem,3.5vw,2.6rem)] font-medium tracking-[-0.02em]">
            {user.name}
          </h1>
          {user.phone && <p className="text-[14px] text-[var(--muted)] mt-1">{user.phone}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={logout}
            className="h-10 px-4 border border-[var(--line-strong)] rounded-sm text-[14px] font-medium inline-flex items-center gap-2 hover:bg-[var(--surface)] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>

      {/* Saved Live Delivery Location Card */}
      <div className="mb-10 p-5 sm:p-6 border border-[var(--line)] bg-[var(--surface)]/55 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-sm bg-[var(--bg)] border border-[var(--line)] inline-flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-[var(--accent)]" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-[var(--muted)]">Saved live location</p>
            {activeLocation?.displayName ? (
              <>
                <p className="text-[16px] font-medium text-[var(--ink)] mt-0.5">
                  {activeLocation.displayName}
                </p>
                <p className="text-[13px] text-[var(--muted)] mt-0.5">
                  {[activeLocation.street, activeLocation.postalCode, activeLocation.country]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {activeLocation.lat !== null && activeLocation.lng !== null && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${activeLocation.lat}&mlon=${activeLocation.lng}#map=15/${activeLocation.lat}/${activeLocation.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] text-[var(--accent)] hover:underline mt-1.5"
                  >
                    View coordinates ({activeLocation.lat}, {activeLocation.lng})
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </>
            ) : (
              <p className="text-[14px] text-[var(--ink)] mt-0.5">
                No delivery location saved yet.
              </p>
            )}
            {locMessage && <p className="text-[13px] text-[var(--accent)] mt-1.5">{locMessage}</p>}
            {locError && <p className="text-[13px] text-[var(--clay)] mt-1.5">{locError}</p>}
          </div>
        </div>

        <button
          type="button"
          onClick={handleUpdateLocation}
          disabled={locLoading}
          className="h-10 px-4 border border-[var(--line-strong)] bg-white hover:bg-[var(--surface)] rounded-sm text-[13.5px] font-medium inline-flex items-center justify-center gap-2 shrink-0 transition-colors disabled:opacity-60"
        >
          {locLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <LocateFixed className="w-4 h-4" />
          )}
          {locLoading ? 'Detecting…' : activeLocation ? 'Update live location' : 'Detect live location'}
        </button>
      </div>

      <h2 className="text-[20px] font-medium mb-4">Order history</h2>

      {orderMessage && (
        <div className="mb-5 px-4 py-2.5 bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[var(--accent)] text-[13.5px] rounded-sm">
          {orderMessage}
        </div>
      )}
      {orderError && (
        <div className="mb-5 px-4 py-2.5 bg-[var(--clay)]/8 border border-[var(--clay)]/35 text-[var(--clay)] text-[13.5px] rounded-sm">
          {orderError}
        </div>
      )}

      {ordersLoading ? (
        <p className="text-[var(--muted)]">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="p-10 sm:p-12 border border-[var(--line)] bg-[var(--surface)]/50 rounded-sm text-center">
          <Package className="w-7 h-7 text-[var(--muted)] mx-auto mb-3 stroke-[1.5]" />
          <p className="text-[15px] text-[var(--ink)] font-medium mb-1">No orders placed yet</p>
          <p className="text-[14px] text-[var(--muted)] mb-5">
            Once you complete checkout, your order timeline appears here.
          </p>
          <Link
            to="/shop"
            className="h-10 px-5 bg-[var(--ink)] text-[var(--bg)] rounded-sm text-[14px] font-medium inline-flex items-center"
          >
            Shop collection
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const activeStepIdx = STATUS_STEPS.indexOf(order.status);
            const canCancel = order.status === 'Placed' || order.status === 'Packing';
            const isCancelled = order.status === 'Cancelled';
            const isConfirming = confirmCancelId === order._id;

            return (
              <div
                key={order._id}
                className="border border-[var(--line)] bg-[var(--bg)] rounded-sm p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
                  <div>
                    <p className="text-[15px] font-semibold text-[var(--ink)]">
                      Order {order.orderNumber}
                    </p>
                    <p className="text-[13px] text-[var(--muted)]">
                      {new Date(order.createdAt).toLocaleDateString()} · {order.paymentMethod}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-sm text-[13px] font-medium ${
                        isCancelled
                          ? 'bg-[var(--clay)]/12 text-[var(--clay)]'
                          : 'bg-[var(--surface)] text-[var(--accent)]'
                      }`}
                    >
                      {order.status}
                    </span>
                    <p className="text-[15px] font-semibold mt-1 tabular-nums">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                </div>

                {/* Order Progress Track */}
                {order.status !== 'Cancelled' && (
                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                    {STATUS_STEPS.map((st, idx) => (
                      <div key={st} className="space-y-1.5">
                        <div
                          className={`h-1 rounded-full ${
                            idx <= activeStepIdx ? 'bg-[var(--accent)]' : 'bg-[var(--surface-strong)]'
                          }`}
                        />
                        <p
                          className={`text-[11px] sm:text-[12px] truncate ${
                            idx <= activeStepIdx
                              ? 'text-[var(--ink)] font-medium'
                              : 'text-[var(--muted)]'
                          }`}
                        >
                          {st}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                  {order.items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="flex gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 aspect-[3/4] object-cover bg-[var(--surface)] rounded-sm shrink-0"
                      />
                      <div className="text-[13px]">
                        <p className="font-medium text-[var(--ink)] leading-snug">{item.name}</p>
                        <p className="text-[var(--muted)] mt-0.5">
                          {item.color} · {item.size} × {item.quantity}
                        </p>
                        <p className="text-[var(--ink)] font-medium mt-0.5 tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Customer Cancellation Bar (allowed only before Shipped) */}
                <div className="pt-4 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {canCancel ? (
                    isConfirming ? (
                      <>
                        <p className="text-[13.5px] text-[var(--ink)] font-medium">
                          Cancel order {order.orderNumber}? This cannot be undone.
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            disabled={cancellingId === order._id}
                            className="h-9 px-3.5 border border-[var(--line-strong)] bg-white rounded-sm text-[13px] font-medium hover:bg-[var(--surface)] transition-colors"
                          >
                            Keep order
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order._id)}
                            disabled={cancellingId === order._id}
                            className="h-9 px-3.5 bg-[var(--clay)] hover:opacity-90 text-white rounded-sm text-[13px] font-medium transition-opacity disabled:opacity-60"
                          >
                            {cancellingId === order._id ? 'Cancelling…' : 'Yes, cancel order'}
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-[13px] text-[var(--muted)]">
                          You can cancel this order before it ships.
                        </p>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(order._id)}
                          className="h-9 px-4 border border-[var(--clay)]/45 text-[var(--clay)] hover:bg-[var(--clay)]/8 rounded-sm text-[13px] font-medium transition-colors self-start sm:self-auto"
                        >
                          Cancel order
                        </button>
                      </>
                    )
                  ) : isCancelled ? (
                    <p className="text-[13px] text-[var(--clay)]">
                      This order has been cancelled.
                    </p>
                  ) : (
                    <p className="text-[13px] text-[var(--muted)]">
                      Order {order.status.toLowerCase()} — cancellation is no longer available after shipping.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
}
