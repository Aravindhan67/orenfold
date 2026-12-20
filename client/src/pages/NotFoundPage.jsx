import { Link } from 'react-router-dom';
import PageTransition from '../components/motion/PageTransition.jsx';

export default function NotFoundPage() {
  return (
    <PageTransition className="container-page py-28 text-center max-w-md">
      <p className="text-[13px] font-medium text-[var(--muted)] mb-2">404</p>
      <h1 className="text-[28px] font-medium tracking-[-0.02em] mb-3">Page not found</h1>
      <p className="text-[15px] text-[var(--muted)] mb-7">
        The page you requested could not be found in the Orenfold storefront.
      </p>
      <Link
        to="/"
        className="h-11 px-6 bg-[var(--ink)] text-[var(--bg)] rounded-sm inline-flex items-center text-[14px] font-medium"
      >
        Return home
      </Link>
    </PageTransition>
  );
}
