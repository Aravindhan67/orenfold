const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric amount in Indian Rupees using en-IN grouping (e.g., ₹28,900).
 */
export function formatPrice(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return '₹0';
  return inrFormatter.format(value);
}
