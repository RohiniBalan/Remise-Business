import { gatewayClient } from './client';

export type CouponStatus = 'ACTIVE' | 'RESERVED' | 'USED' | 'EXPIRED' | 'DISABLED';
export type CouponWhatsAppStatus = 'PENDING' | 'SENDING' | 'SENT' | 'FAILED';

export interface StoreCoupon {
  id: string;
  code: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  storeId: string;
  storeName: string;
  minPurchaseAmount: number;
  discountAmount: number;
  validUntil: string;
  status: CouponStatus;
  whatsapp: { status: CouponWhatsAppStatus; error: string | null; attempts: number; lastAttemptAt: string | null; sentAt: string | null };
  redeemedOrderId: string | null;
  redeemedAt: string | null;
  createdAt: string;
}

export interface CouponCustomerInfo {
  customerId: string;
  email: string;
  name: string;
  hasWhatsAppNumber: boolean;
  isRepeatCustomer: boolean;
}

export const couponApi = {
  getCustomer: (storeId: string, customerId: string) =>
    gatewayClient.get(`/api/orders/coupons/store/${encodeURIComponent(storeId)}/customer/${encodeURIComponent(customerId)}`),
  listForStore: (storeId: string) => gatewayClient.get(`/api/orders/coupons/store/${encodeURIComponent(storeId)}`),
  create: (storeId: string, body: {
    customerId: string; code: string; minPurchaseAmount: string; discountAmount: string; validUntil: string; idempotencyKey: string;
  }) => gatewayClient.post(`/api/orders/coupons/store/${encodeURIComponent(storeId)}`, body),
  resendWhatsApp: (couponId: string) => gatewayClient.post(`/api/orders/coupons/${encodeURIComponent(couponId)}/resend-whatsapp`, {}),
};

// ── Client-side validation (same rules as the website and the backend;
//    the backend re-validates and remains authoritative) ──────────────────────
export const COUPON_CODE_MAX = 10;

export const validateCouponCodeInput = (raw: string): string | null => {
  const v = (raw || '').trim();
  if (!v) return 'Coupon code is required.';
  if (/\s/.test(v)) return 'Coupon code cannot contain spaces.';
  if (!/^[A-Za-z0-9]+$/.test(v)) return 'Use only English letters (A-Z) and numbers (0-9).';
  if (v.length < 8) return 'Coupon code must be at least 8 characters.';
  if (v.length > 10) return 'Coupon code must be at most 10 characters.';
  if (!/[A-Za-z]/.test(v)) return 'Coupon code must include at least one letter.';
  if (!/[0-9]/.test(v)) return 'Coupon code must include at least one number.';
  return null;
};

export const validateMoneyInput = (raw: string, label: string): string | null => {
  const v = (raw || '').trim();
  if (!v) return `${label} is required.`;
  if (v.startsWith('-')) return `${label} cannot be negative.`;
  if (/^\d+\.\d{3,}$/.test(v)) return `${label} can have at most 2 decimal places.`;
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return `${label} must be a valid amount in rupees.`;
  const n = Number(v);
  if (!Number.isFinite(n)) return `${label} must be a valid number.`;
  if (n <= 0) return `${label} must be greater than zero.`;
  if (n > 1000000) return `${label} is too large.`;
  return null;
};

/** Today's calendar date in Asia/Kolkata as YYYY-MM-DD. */
export const todayInIst = () => new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);

export const validateCouponForm = (f: { code: string; minPurchaseAmount: string; discountAmount: string; validUntil: string }) => {
  const errors: Record<string, string> = {};
  const c = validateCouponCodeInput(f.code);
  if (c) errors.code = c;
  const m = validateMoneyInput(f.minPurchaseAmount, 'Minimum purchase amount');
  if (m) errors.minPurchaseAmount = m;
  const d = validateMoneyInput(f.discountAmount, 'Discount amount');
  if (d) errors.discountAmount = d;
  if (!m && !d && Math.round(Number(f.discountAmount) * 100) >= Math.round(Number(f.minPurchaseAmount) * 100)) {
    errors.discountAmount = 'Discount amount must be less than the minimum purchase amount.';
  }
  if (!f.validUntil) errors.validUntil = 'Validity date is required.';
  else if (f.validUntil < todayInIst()) errors.validUntil = 'Validity date cannot be in the past.';
  return errors;
};

export const formatInr = (n: number) =>
  `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const formatValidityDate = (ymd: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
  if (!m) return ymd;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}`;
};

export const newIdempotencyKey = () => `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;

/** Registered customer accounts only (24-hex Mongo id). */
export const isAccountCustomerId = (id: any) => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id);
