import React, { useEffect, useRef, useState } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Platform, KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { X, Ticket, Send, CheckCircle2, AlertTriangle, RefreshCw, MessageCircle, Calendar } from 'lucide-react-native';
import { CustomerColors, Spacing, FontSizes, BorderRadius } from '../../styles/theme';
import {
  couponApi, StoreCoupon, CouponCustomerInfo, validateCouponForm, validateCouponCodeInput, validateMoneyInput,
  todayInIst, formatInr, formatValidityDate, newIdempotencyKey, COUPON_CODE_MAX,
} from '../../api/couponApi';

type Form = { code: string; minPurchaseAmount: string; discountAmount: string; validUntil: string };
const EMPTY: Form = { code: '', minPurchaseAmount: '', discountAmount: '', validUntil: '' };

const STATUS_LABEL: Record<string, string> = { ACTIVE: 'Active', RESERVED: 'Payment pending', USED: 'Redeemed', EXPIRED: 'Expired', DISABLED: 'Disabled' };
const WA_LABEL: Record<string, string> = { SENT: 'WhatsApp sent', FAILED: 'WhatsApp failed', SENDING: 'Sending…', PENDING: 'Not sent yet' };

const ymdFromLocalDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const localDateFromYmd = (ymd: string) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
};

export function CouponStatusPill({ status, isDark }: { status: string; isDark: boolean }) {
  const palette: Record<string, [string, string]> = {
    ACTIVE: ['#ECFDF5', '#047857'], RESERVED: ['#EFF6FF', '#1D4ED8'], USED: ['#F3F4F6', '#374151'],
    EXPIRED: ['#FFFBEB', '#B45309'], DISABLED: ['#FEF2F2', '#B91C1C'],
  };
  const [bg, fg] = palette[status] || palette.USED;
  return (
    <View style={{ backgroundColor: isDark ? '#1F2937' : bg, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2 }}>
      <Text style={{ fontSize: 9, fontWeight: '700', color: isDark ? '#E5E7EB' : fg }}>{STATUS_LABEL[status] || status}</Text>
    </View>
  );
}

export default function CreateCouponModal({
  visible, onClose, isDark, storeId, customer, existingCoupons, onCouponsChanged,
}: {
  visible: boolean;
  onClose: () => void;
  isDark: boolean;
  storeId: string;
  customer: { customerId: string; name: string };
  existingCoupons: StoreCoupon[];
  onCouponsChanged: (c: StoreCoupon) => void;
}) {
  const s = getStyles(isDark);
  const [form, setForm] = useState<Form>(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [account, setAccount] = useState<CouponCustomerInfo | null>(null);
  const [accountError, setAccountError] = useState('');
  const [loadingAccount, setLoadingAccount] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<{ coupon: StoreCoupon; message: string } | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const submittingRef = useRef(false);
  const idemKey = useRef(newIdempotencyKey());

  useEffect(() => {
    if (!visible) return;
    setForm(EMPTY); setTouched({}); setServerErrors({}); setSubmitError(''); setResult(null);
    idemKey.current = newIdempotencyKey();
    setAccount(null); setAccountError(''); setLoadingAccount(true);
    couponApi.getCustomer(storeId, customer.customerId)
      .then(res => setAccount(res.data?.data || null))
      .catch(err => setAccountError(err?.response?.data?.message || "Could not load this customer's account."))
      .finally(() => setLoadingAccount(false));
  }, [visible, storeId, customer.customerId]);

  const allErrors = validateCouponForm(form);
  const errorFor = (k: keyof Form): string | null => {
    if (serverErrors[k]) return serverErrors[k];
    if (!touched[k]) return null;
    if (k === 'code') return validateCouponCodeInput(form.code);
    if (k === 'minPurchaseAmount') return validateMoneyInput(form.minPurchaseAmount, 'Minimum purchase amount');
    return allErrors[k] || null;
  };
  const set = (k: keyof Form, v: string) => {
    setForm(f => ({ ...f, [k]: k === 'code' ? v.toUpperCase().slice(0, COUPON_CODE_MAX + 2) : v }));
    setTouched(t => ({ ...t, [k]: true }));
    setServerErrors(e => { const n = { ...e }; delete n[k]; return n; });
    setSubmitError('');
  };

  const submit = async () => {
    if (submittingRef.current) return; // double-tap guard
    setTouched({ code: true, minPurchaseAmount: true, discountAmount: true, validUntil: true });
    if (Object.keys(allErrors).length || !account?.isRepeatCustomer) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await couponApi.create(storeId, {
        customerId: customer.customerId,
        code: form.code.trim(),
        minPurchaseAmount: form.minPurchaseAmount.trim(),
        discountAmount: form.discountAmount.trim(),
        validUntil: form.validUntil,
        idempotencyKey: idemKey.current,
      });
      setResult({ coupon: res.data.data, message: res.data.message || 'Coupon created.' });
      onCouponsChanged(res.data.data);
      idemKey.current = newIdempotencyKey();
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.errors) setServerErrors(data.errors);
      setSubmitError(data?.message || err?.message || 'Could not create the coupon. Please try again.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const resend = async (c: StoreCoupon) => {
    setResendingId(c.id);
    try {
      const res = await couponApi.resendWhatsApp(c.id);
      onCouponsChanged(res.data.data);
      if (result?.coupon.id === c.id) setResult({ coupon: res.data.data, message: res.data.message });
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.data) onCouponsChanged(data.data);
      if (result?.coupon.id === c.id) setResult({ coupon: data?.data || c, message: data?.message || 'Retry failed.' });
    } finally {
      setResendingId(null);
    }
  };

  const field = (k: keyof Form, label: string, hint: string, props: any) => {
    const err = errorFor(k);
    return (
      <View style={s.field}>
        <Text style={s.label}>{label}</Text>
        <TextInput
          {...props}
          value={form[k]}
          onChangeText={(v: string) => set(k, props.keyboardType === 'decimal-pad' ? v.replace(/[^0-9.]/g, '') : v)}
          onBlur={() => setTouched(t => ({ ...t, [k]: true }))}
          placeholderTextColor={isDark ? '#6B7280' : '#9CA3AF'}
          style={[s.input, err ? s.inputError : null, props.style]}
          accessibilityLabel={label}
        />
        {err ? <Text style={s.error} accessibilityRole="alert">{err}</Text> : <Text style={s.hint}>{hint}</Text>}
      </View>
    );
  };

  const canSubmit = Boolean(account?.isRepeatCustomer) && !loadingAccount && !submitting;
  const preview = form.code && form.minPurchaseAmount && form.discountAmount && !allErrors.code && !allErrors.minPurchaseAmount && !allErrors.discountAmount;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={() => !submitting && onClose()}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.backdrop}>
        <View style={s.sheet}>
          <View style={s.header}>
            <View style={s.headerTitle}>
              <Ticket size={18} color={CustomerColors.teal600} />
              <Text style={s.title}>Create Coupon</Text>
            </View>
            <TouchableOpacity onPress={onClose} disabled={submitting} accessibilityLabel="Close">
              <X size={20} color={isDark ? '#9CA3AF' : '#6B7280'} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
            <Text style={s.intro}>
              An exclusive, single-use coupon for <Text style={{ fontWeight: '800' }}>{account?.name || customer.name}</Text>. Only this customer can use it, only for products from your store, and it cannot be combined with Private Offers or other discounts.
            </Text>

            {result ? (
              <View style={[s.result, result.coupon.whatsapp.status === 'SENT' ? s.resultOk : s.resultWarn]}>
                <View style={s.row}>
                  {result.coupon.whatsapp.status === 'SENT'
                    ? <CheckCircle2 size={16} color="#059669" />
                    : <AlertTriangle size={16} color="#D97706" />}
                  <Text style={s.resultTitle}> Coupon {result.coupon.code} created</Text>
                </View>
                <Text style={s.resultMsg}>{result.message}</Text>
                {result.coupon.whatsapp.status === 'FAILED' && (
                  <TouchableOpacity style={s.retryBtn} onPress={() => resend(result.coupon)} disabled={resendingId === result.coupon.id}>
                    {resendingId === result.coupon.id ? <ActivityIndicator size="small" color="#fff" /> : <RefreshCw size={13} color="#fff" />}
                    <Text style={s.retryText}>Retry WhatsApp</Text>
                  </TouchableOpacity>
                )}
                <View style={[s.row, { marginTop: Spacing.sm, gap: Spacing.sm }]}>
                  <TouchableOpacity style={s.secondaryBtn} onPress={() => { setResult(null); setForm(EMPTY); setTouched({}); }}>
                    <Text style={s.secondaryText}>Create another</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.doneBtn} onPress={onClose}>
                    <Text style={s.retryText}>Done</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <>
                <View style={s.field}>
                  <Text style={s.label}>Customer Email</Text>
                  <TextInput value={loadingAccount ? 'Loading…' : account?.email || ''} editable={false} style={[s.input, s.readOnly]} accessibilityLabel="Customer email (read only)" />
                  {accountError ? <Text style={s.error}>{accountError}</Text> : null}
                  {account && !account.isRepeatCustomer ? <Text style={s.error}>Coupons can only be created for repeat customers of your store.</Text> : null}
                  {account && !account.hasWhatsAppNumber ? <Text style={s.warn}>This customer has no WhatsApp number on their account. The coupon will be saved but cannot be sent on WhatsApp.</Text> : null}
                </View>

                {field('code', 'Coupon Code', '8–10 characters, English letters and numbers, at least one of each (e.g. SAVE25AB).', {
                  autoCapitalize: 'characters', autoCorrect: false, maxLength: COUPON_CODE_MAX + 2, placeholder: 'SAVE25AB', style: { letterSpacing: 1, fontWeight: '700' },
                })}
                {field('minPurchaseAmount', 'Minimum Purchase Amount (₹)', 'Only products from your store count. Delivery fees are not included.', {
                  keyboardType: 'decimal-pad', placeholder: '100',
                })}
                {field('discountAmount', 'Coupon Discount Amount (₹)', 'A fixed amount, less than the minimum purchase.', {
                  keyboardType: 'decimal-pad', placeholder: '25',
                })}

                <View style={s.field}>
                  <Text style={s.label}>Coupon Valid Until</Text>
                  <TouchableOpacity style={[s.input, s.dateBtn, errorFor('validUntil') ? s.inputError : null]} onPress={() => setShowPicker(true)} accessibilityRole="button" accessibilityLabel="Choose validity date">
                    <Text style={{ color: form.validUntil ? (isDark ? '#fff' : CustomerColors.black) : '#9CA3AF', fontSize: FontSizes.sm }}>
                      {form.validUntil ? formatValidityDate(form.validUntil) : 'Select a date'}
                    </Text>
                    <Calendar size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                  </TouchableOpacity>
                  {errorFor('validUntil')
                    ? <Text style={s.error}>{errorFor('validUntil')}</Text>
                    : <Text style={s.hint}>{form.validUntil ? `Valid through the end of ${formatValidityDate(form.validUntil)} (India time).` : 'Valid until the end of the selected day (India time).'}</Text>}
                </View>
                {showPicker && (
                  <DateTimePicker
                    value={form.validUntil ? localDateFromYmd(form.validUntil) : localDateFromYmd(todayInIst())}
                    mode="date"
                    display="default"
                    minimumDate={localDateFromYmd(todayInIst())}
                    onChange={(event: any, date?: Date) => {
                      setShowPicker(Platform.OS === 'ios');
                      if (event?.type === 'set' && date) set('validUntil', ymdFromLocalDate(date));
                      else setTouched(t => ({ ...t, validUntil: true }));
                    }}
                  />
                )}

                {preview ? (
                  <View style={s.preview}>
                    <Text style={s.previewText}>
                      Customer gets <Text style={{ fontWeight: '800' }}>{formatInr(Number(form.discountAmount))} off</Text> when their products from your store total <Text style={{ fontWeight: '800' }}>{formatInr(Number(form.minPurchaseAmount))}</Text> or more, using code <Text style={{ fontWeight: '800' }}>{form.code}</Text>.
                    </Text>
                  </View>
                ) : null}

                {submitError ? <Text style={[s.error, s.submitError]}>{submitError}</Text> : null}

                <TouchableOpacity style={[s.sendBtn, !canSubmit && { opacity: 0.6 }]} onPress={submit} disabled={!canSubmit} accessibilityRole="button" accessibilityState={{ busy: submitting, disabled: !canSubmit }}>
                  {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Send size={16} color="#fff" />}
                  <Text style={s.sendText}>{submitting ? 'Creating and sending…' : 'Send Coupon via WhatsApp'}</Text>
                </TouchableOpacity>
              </>
            )}

            <View style={s.history}>
              <Text style={s.historyTitle}>COUPONS FOR THIS CUSTOMER</Text>
              {existingCoupons.length === 0 ? (
                <Text style={s.hint}>No coupons created for this customer yet.</Text>
              ) : existingCoupons.map(c => (
                <View key={c.id} style={s.historyItem}>
                  <View style={[s.row, { justifyContent: 'space-between' }]}>
                    <Text style={s.historyCode}>{c.code}</Text>
                    <CouponStatusPill status={c.status} isDark={isDark} />
                  </View>
                  <Text style={s.hint}>{formatInr(c.discountAmount)} off on {formatInr(c.minPurchaseAmount)}+ · Valid until {formatValidityDate(c.validUntil)}</Text>
                  <View style={[s.row, { marginTop: 2 }]}>
                    <MessageCircle size={11} color={c.whatsapp.status === 'SENT' ? '#059669' : c.whatsapp.status === 'FAILED' ? CustomerColors.primary : '#6B7280'} />
                    <Text style={[s.hint, { marginTop: 0 }]}> {WA_LABEL[c.whatsapp.status] || c.whatsapp.status}{c.redeemedOrderId ? ` · Used on order ${c.redeemedOrderId}` : ''}</Text>
                  </View>
                  {c.whatsapp.status === 'FAILED' ? (
                    <>
                      {c.whatsapp.error ? <Text style={s.warn}>{c.whatsapp.error}</Text> : null}
                      <TouchableOpacity style={s.smallRetry} onPress={() => resend(c)} disabled={resendingId === c.id}>
                        {resendingId === c.id ? <ActivityIndicator size="small" color={CustomerColors.teal700} /> : <RefreshCw size={12} color={CustomerColors.teal700} />}
                        <Text style={s.smallRetryText}>Retry WhatsApp</Text>
                      </TouchableOpacity>
                    </>
                  ) : null}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '92%', backgroundColor: isDark ? '#111827' : '#FFFFFF', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: isDark ? '#1F2937' : '#F3F4F6' },
  headerTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: FontSizes.base, fontWeight: '800', color: isDark ? '#F9FAFB' : CustomerColors.black },
  body: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  intro: { fontSize: FontSizes.xs, color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, marginBottom: Spacing.md, lineHeight: 17 },
  field: { marginBottom: Spacing.md },
  label: { fontSize: FontSizes.xs, fontWeight: '700', color: isDark ? '#E5E7EB' : '#374151', marginBottom: 4 },
  input: {
    minHeight: 44, borderWidth: 1, borderColor: isDark ? '#374151' : CustomerColors.steelBorder, borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md, fontSize: FontSizes.sm, color: isDark ? '#FFFFFF' : CustomerColors.black, backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
  },
  readOnly: { backgroundColor: isDark ? '#0f172a' : '#F9FAFB', color: isDark ? '#9CA3AF' : '#6B7280' },
  inputError: { borderColor: CustomerColors.primary },
  dateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  hint: { fontSize: 11, color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, marginTop: 4 },
  error: { fontSize: 11, color: CustomerColors.primary, marginTop: 4, fontWeight: '600' },
  warn: { fontSize: 11, color: isDark ? '#FCD34D' : '#B45309', marginTop: 4 },
  submitError: { marginBottom: Spacing.sm, padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: isDark ? 'rgba(239,68,68,0.12)' : '#FEF2F2' },
  preview: { backgroundColor: isDark ? '#134e4a' : '#DFF1F1', borderColor: isDark ? '#115e59' : CustomerColors.steelBorder, borderWidth: 1, borderRadius: BorderRadius.md, padding: Spacing.sm, marginBottom: Spacing.md },
  previewText: { fontSize: FontSizes.xs, color: isDark ? '#99F6E4' : CustomerColors.teal700 },
  sendBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: CustomerColors.primary, borderRadius: BorderRadius.md, minHeight: 48 },
  sendText: { color: '#fff', fontWeight: '800', fontSize: FontSizes.sm },
  result: { borderWidth: 1, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md },
  resultOk: { backgroundColor: isDark ? 'rgba(16,185,129,0.12)' : '#ECFDF5', borderColor: isDark ? '#065F46' : '#A7F3D0' },
  resultWarn: { backgroundColor: isDark ? 'rgba(245,158,11,0.12)' : '#FFFBEB', borderColor: isDark ? '#92400E' : '#FDE68A' },
  resultTitle: { fontWeight: '800', fontSize: FontSizes.sm, color: isDark ? '#F9FAFB' : CustomerColors.black },
  resultMsg: { fontSize: FontSizes.xs, marginTop: 4, color: isDark ? '#D1D5DB' : '#374151' },
  row: { flexDirection: 'row', alignItems: 'center' },
  retryBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: Spacing.sm, backgroundColor: CustomerColors.teal600, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: 8 },
  retryText: { color: '#fff', fontWeight: '700', fontSize: FontSizes.xs },
  secondaryBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: isDark ? '#374151' : CustomerColors.steelBorder },
  secondaryText: { fontWeight: '700', fontSize: FontSizes.xs, color: isDark ? '#E5E7EB' : '#374151' },
  doneBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: BorderRadius.md, backgroundColor: CustomerColors.teal600 },
  history: { marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: isDark ? '#1F2937' : '#F3F4F6' },
  historyTitle: { fontSize: 10, fontWeight: '800', color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, marginBottom: Spacing.sm },
  historyItem: { borderWidth: 1, borderColor: isDark ? '#374151' : CustomerColors.steelBorder, borderRadius: BorderRadius.md, padding: Spacing.sm, marginBottom: Spacing.sm },
  historyCode: { fontWeight: '800', letterSpacing: 1, fontSize: FontSizes.sm, color: isDark ? '#F9FAFB' : CustomerColors.black },
  smallRetry: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', marginTop: 6, borderWidth: 1, borderColor: CustomerColors.steelBorder, borderRadius: BorderRadius.md, paddingHorizontal: 8, paddingVertical: 4 },
  smallRetryText: { fontSize: 11, fontWeight: '700', color: CustomerColors.teal700 },
});
