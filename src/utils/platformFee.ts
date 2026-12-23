import { useState, useEffect } from 'react';
import { paymentApi } from '../api/paymentApi';

export interface PlatformFeeConfig {
  enabled: boolean;
  type: 'fixed' | 'percentage';
  value: number;
  platformFee: number;
}

let cachedConfig: PlatformFeeConfig | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 60 * 1000;

export function getFallbackPlatformFee(subtotal: number = 0): number {
  const envVal = parseFloat(process.env.EXPO_PUBLIC_PLATFORM_COMMISSION_VALUE || '0');
  const envType = (process.env.EXPO_PUBLIC_PLATFORM_COMMISSION_TYPE || 'fixed').toLowerCase();
  const value = Number.isFinite(envVal) && envVal >= 0 ? envVal : 0;

  if (envType === 'percentage') {
    return subtotal > 0 ? Math.round(subtotal * (value / 100)) : 0;
  }
  return value;
}

export async function fetchPlatformFee(subtotal: number = 0): Promise<number> {
  const now = Date.now();
  if (cachedConfig && now - lastFetchTime < CACHE_TTL_MS) {
    if (cachedConfig.type === 'percentage') {
      return subtotal > 0 ? Math.round(subtotal * (cachedConfig.value / 100)) : 0;
    }
    return cachedConfig.platformFee;
  }

  try {
    const res = await paymentApi.getPlatformFee(subtotal);
    if (res.data?.success) {
      cachedConfig = {
        enabled: Boolean(res.data.enabled),
        type: res.data.type || 'fixed',
        value: Number(res.data.value || 0),
        platformFee: Number(res.data.platformFee || 0),
      };
      lastFetchTime = now;
      return cachedConfig.platformFee;
    }
  } catch (e) {
    // fallback
  }

  return getFallbackPlatformFee(subtotal);
}

export function usePlatformFee(subtotal: number = 0): number {
  const [fee, setFee] = useState<number>(() => getFallbackPlatformFee(subtotal));

  useEffect(() => {
    let mounted = true;
    fetchPlatformFee(subtotal).then(val => {
      if (mounted) setFee(val);
    });
    return () => {
      mounted = false;
    };
  }, [subtotal]);

  return fee;
}

export interface CommissionConfigState {
  loading: boolean;
  error: boolean;
  enabled: boolean;
  type: 'fixed' | 'percentage' | null;
  value: number | null;
}

async function loadCommissionConfig(): Promise<{ enabled: boolean; type: 'fixed' | 'percentage'; value: number }> {
  const now = Date.now();
  if (cachedConfig && now - lastFetchTime < CACHE_TTL_MS) {
    return { enabled: cachedConfig.enabled, type: cachedConfig.type, value: cachedConfig.value };
  }

  const res = await paymentApi.getPlatformFee(0);
  if (!res.data?.success) {
    throw new Error('Platform fee config request did not succeed');
  }
  cachedConfig = {
    enabled: Boolean(res.data.enabled),
    type: res.data.type || 'fixed',
    value: Number(res.data.value || 0),
    platformFee: Number(res.data.platformFee || 0),
  };
  lastFetchTime = now;
  return { enabled: cachedConfig.enabled, type: cachedConfig.type, value: cachedConfig.value };
}

// Live platform commission config (PLATFORM_COMMISSION_TYPE / PLATFORM_COMMISSION_VALUE
// read from payment-service), for display purposes (e.g. Seller/Store Settings).
// Shares the same 60s cache as fetchPlatformFee/usePlatformFee above.
export function useCommissionConfig(): CommissionConfigState {
  const [state, setState] = useState<CommissionConfigState>({
    loading: true,
    error: false,
    enabled: true,
    type: null,
    value: null,
  });

  useEffect(() => {
    let mounted = true;
    loadCommissionConfig()
      .then(cfg => {
        if (mounted) setState({ loading: false, error: false, ...cfg });
      })
      .catch(() => {
        if (mounted) setState(s => ({ ...s, loading: false, error: true }));
      });
    return () => {
      mounted = false;
    };
  }, []);

  return state;
}
