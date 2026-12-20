import { useEffect, useState } from 'react';
import { ExternalLink, MapPin, Search } from 'lucide-react';
import { api } from '../api/client.js';
import { formatPrice } from '../utils/currency.js';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .getAdminSummary()
      .then((res) => setCustomers(res.customers || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.location?.displayName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] sm:text-[28px] font-medium tracking-[-0.02em]">Customers</h1>
          <p className="text-[14px] text-[var(--muted)] mt-1">
            Registered accounts, saved live locations, and order totals.
          </p>
        </div>

        <div className="flex items-center h-10 px-3 bg-white border border-[var(--line-strong)] rounded-sm sm:w-[260px]">
          <Search className="w-4 h-4 text-[var(--muted)] mr-2 shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, city…"
            className="flex-1 min-w-0 bg-transparent text-[14px] outline-none"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-[var(--muted)] py-8">Loading customers…</p>
      ) : filtered.length === 0 ? (
        <div className="p-10 bg-white border border-[var(--line)] rounded-sm text-center text-[var(--muted)]">
          No customer accounts found.
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((customer) => (
              <div
                key={customer._id}
                className="p-4 bg-white border border-[var(--line)] rounded-sm space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-[15px]">{customer.name}</p>
                    <p className="text-[13px] text-[var(--muted)] truncate">{customer.email}</p>
                    {customer.phone && (
                      <p className="text-[12.5px] text-[var(--muted)]">{customer.phone}</p>
                    )}
                  </div>
                  <p className="font-semibold tabular-nums shrink-0">
                    {formatPrice(customer.totalSpent)}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--line)] text-[12.5px] text-[var(--muted)]">
                  <span>{customer.orderCount} order{customer.orderCount === 1 ? '' : 's'}</span>
                  {customer.location?.displayName ? (
                    <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                      <MapPin className="w-3.5 h-3.5" />
                      {customer.location.displayName}
                    </span>
                  ) : (
                    <span>No saved location</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-[var(--line)] rounded-sm overflow-x-auto">
            <table className="w-full text-[14px] min-w-[700px]">
              <thead className="bg-[var(--surface)]/70 text-left text-[var(--muted)] border-b border-[var(--line)]">
                <tr>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Phone</th>
                  <th className="py-3 px-4 font-medium">Live location</th>
                  <th className="py-3 px-4 font-medium">Orders</th>
                  <th className="py-3 px-4 font-medium text-right">Total spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {filtered.map((customer) => (
                  <tr key={customer._id} className="hover:bg-[var(--bg)]/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[var(--ink)]">{customer.name}</p>
                      <p className="text-[12.5px] text-[var(--muted)]">{customer.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--muted)]">{customer.phone || '—'}</td>
                    <td className="py-3.5 px-4">
                      {customer.location?.displayName ? (
                        <div className="inline-flex items-center gap-1.5 text-[13px]">
                          <MapPin className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                          <span>{customer.location.displayName}</span>
                          {customer.location.lat !== null && customer.location.lng !== null && (
                            <a
                              href={`https://www.openstreetmap.org/?mlat=${customer.location.lat}&mlon=${customer.location.lng}#map=14/${customer.location.lat}/${customer.location.lng}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[var(--accent)] hover:underline"
                              aria-label="Open on map"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-[var(--muted)] text-[13px]">Not set</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">{customer.orderCount}</td>
                    <td className="py-3.5 px-4 text-right font-medium tabular-nums">
                      {formatPrice(customer.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
