// Currency and pricing rules in one place.
// The backend has the matching rules in backend/data/pricing.js
export const FREE_SHIPPING_OVER = 999;
export const SHIPPING_FEE = 79;

const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

export const formatPrice = (amount) => formatter.format(amount);

export const formatNumber = (amount) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount);

export const getDiscountPercent = (price, originalPrice) => {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
};
