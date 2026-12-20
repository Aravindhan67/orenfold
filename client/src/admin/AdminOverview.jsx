import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, IndianRupee, Package, ShoppingBag, Users } from 'lucide-react';
import { api } from '../api/client.js';
import { formatPrice } from '../utils/currency.js';

export default function AdminOverview() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAdminSummary()
      .then((res) => setSummary(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-52 bg-white rounded-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-white rounded-sm border border-[var(--line)]" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-6 bg-white border border-[var(--line)] rounded-sm text-[var(--clay)]">
        {error || 'Could not load admin dashboard metrics.'}
      </div>
    );
  }

  const { stats, categories, lowStockProducts, recentOrders } = summary;
  const maxStock = Math.max(1, ...categories.map((c) => c.totalStock));

  const kpis = [
    {
      label: 'Gross revenue',
      value: formatPrice(stats.grossRevenue),
      sub: `${stats.orderCount} total orders`,
      icon: IndianRupee,
    },
    {
      label: 'Pending orders',
      value: stats.pendingCount,
      sub: 'Placed or packing',
      icon: ShoppingBag,
    },
    {
      label: 'Active garments',
      value: stats.skuCount,
      sub: `${stats.lowStockCount} low-stock alerts`,
      icon: Package,
    },
    {
      label: 'Registered customers',
      value: stats.customerCount,
      sub: 'Active accounts',
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-[24px] sm:text-[28px] font-medium tracking-[-0.02em]">
            Dashboard Overview
          </h1>
          <p className="text-[14px] text-[var(--muted)] mt-1">
            Live snapshot of Orenfold inventory, orders, and customers.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link
            to="/admin/products"
            className="h-9 px-4 bg-[#3a4638] hover:bg-[#2d372b] text-white rounded-sm text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            Manage products
          </Link>
          <Link
            to="/admin/orders"
            className="h-9 px-4 border border-[var(--line-strong)] bg-white hover:bg-[var(--surface)] rounded-sm text-[13px] font-medium inline-flex items-center transition-colors"
          >
            View orders
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="p-4 sm:p-5 bg-white border border-[var(--line)] rounded-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-[13px] text-[var(--muted)]">{item.label}</p>
                <Icon className="w-4 h-4 text-[var(--accent)]" />
              </div>
              <p className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] tabular-nums">
                {item.value}
              </p>
              <p className="text-[12px] text-[var(--muted)]">{item.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6">
        {/* Category Inventory Breakdown */}
        <div className="xl:col-span-6 p-5 sm:p-6 bg-white border border-[var(--line)] rounded-sm">
          <h2 className="text-[16px] font-semibold mb-1">Inventory by category</h2>
          <p className="text-[13px] text-[var(--muted)] mb-5">Units currently in stock across each line.</p>
          <div className="space-y-4">
            {categories.map((cat) => (
              <div key={cat.category} className="space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-[var(--ink)]">
                    {cat.category}{' '}
                    <span className="text-[var(--muted)] font-normal">({cat.skuCount} SKUs)</span>
                  </span>
                  <span className="tabular-nums font-medium">{cat.totalStock} units</span>
                </div>
                <div className="h-2 bg-[var(--surface)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3a4638] rounded-full transition-all duration-500"
                    style={{ width: `${Math.round((cat.totalStock / maxStock) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="xl:col-span-6 p-5 sm:p-6 bg-white border border-[var(--line)] rounded-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[var(--clay)]" />
              Low stock watchlist
            </h2>
            <Link to="/admin/products" className="text-[12.5px] font-medium text-[var(--accent)] hover:underline">
              Restock
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-[14px] text-[var(--muted)] py-6">
              All garments are comfortably stocked above 20 units.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {lowStockProducts.map((p) => (
                <li key={p._id} className="py-3 flex items-center gap-3">
                  <img
                    src={p.images?.[0]}
                    alt={p.name}
                    className="w-10 aspect-[3/4] object-cover rounded-sm bg-[var(--surface)] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-medium truncate">{p.name}</p>
                    <p className="text-[12px] text-[var(--muted)]">{p.category}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-sm bg-[var(--clay)]/10 text-[var(--clay)] text-[12px] font-medium tabular-nums shrink-0">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="p-5 sm:p-6 bg-white border border-[var(--line)] rounded-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-semibold">Recent orders</h2>
          <Link
            to="/admin/orders"
            className="text-[13px] font-medium text-[var(--accent)] inline-flex items-center gap-1 hover:underline"
          >
            All orders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-[14px] text-[var(--muted)] py-6">No orders placed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13.5px] min-w-[560px]">
              <thead className="text-left text-[var(--muted)] border-b border-[var(--line)]">
                <tr>
                  <th className="py-2.5 pr-4 font-medium">Order</th>
                  <th className="py-2.5 px-4 font-medium">Customer</th>
                  <th className="py-2.5 px-4 font-medium">Items</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 pl-4 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-4 font-medium">{order.orderNumber}</td>
                    <td className="py-3 px-4">{order.shippingAddress?.fullName}</td>
                    <td className="py-3 px-4 tabular-nums">{order.items.length}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-sm bg-[var(--surface)] text-[12px] font-medium text-[var(--accent)]">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right font-medium tabular-nums">
                      {formatPrice(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
