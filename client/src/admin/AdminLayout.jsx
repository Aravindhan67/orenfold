import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import OrenfoldLogo from '../components/brand/OrenfoldLogo.jsx';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', end: true, icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  { label: 'Customers', to: '/admin/customers', icon: Users },
];

export default function AdminLayout() {
  const { admin, loading, isAdmin, adminLogout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-[#f4f3ef] flex items-center justify-center text-[14px] text-[var(--muted)]">
        Loading Orenfold Admin…
      </div>
    );
  }

  if (!admin || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  function handleLogout() {
    adminLogout();
    navigate('/admin/login', { replace: true });
  }

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#161513] text-[#f6f4ef]">
      {/* Brand Header */}
      <div className="h-[68px] px-5 border-b border-white/10 flex items-center justify-between shrink-0">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <OrenfoldLogo tone="light" size="sm" subtext="Admin Console" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden w-9 h-9 inline-flex items-center justify-center rounded-sm hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1" aria-label="Admin navigation">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `h-10 px-3 rounded-sm flex items-center gap-3 text-[14px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#3a4638] text-white'
                    : 'text-white/70 hover:text-white hover:bg-white/8'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-white/10 space-y-1.5 shrink-0">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="h-9 px-3 rounded-sm flex items-center justify-between text-[13px] text-white/70 hover:text-white hover:bg-white/8 transition-colors"
        >
          <span>View storefront</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>

        <div className="px-3 py-2.5 rounded-sm bg-white/5 border border-white/10">
          <p className="text-[12.5px] font-medium text-white truncate">{admin.name}</p>
          <p className="text-[11.5px] text-white/55 truncate">{admin.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full h-9 px-3 rounded-sm flex items-center gap-2.5 text-[13px] text-white/70 hover:text-white hover:bg-white/8 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#f4f3ef] text-[var(--ink)] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-[100dvh]">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-[min(280px,84vw)] h-[100dvh] lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar (Mobile & Tablet) */}
        <header className="sticky top-0 z-30 h-[60px] lg:h-[68px] px-4 sm:px-6 lg:px-8 bg-white/95 backdrop-blur-sm border-b border-[var(--line)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 inline-flex items-center justify-center rounded-sm border border-[var(--line)] hover:bg-[var(--surface)]"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[var(--ink)] truncate">
                Orenfold Operations
              </p>
              <p className="hidden sm:block text-[12px] text-[var(--muted)] truncate">
                Separate store management workspace
              </p>
            </div>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="h-9 px-3 border border-[var(--line-strong)] bg-[var(--bg)] hover:bg-[var(--surface)] rounded-sm text-[12.5px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <span className="hidden min-[400px]:inline">Open store</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-[max(2rem,env(safe-area-inset-bottom))] max-w-[1380px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
