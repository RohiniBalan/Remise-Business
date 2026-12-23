import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search, Star, Users, Tag, Ticket } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import CreateCouponModal, { CouponStatusPill } from '../../components/store/CreateCouponModal';
import { couponApi, StoreCoupon, isAccountCustomerId } from '../../api/couponApi';
import { useOptionalStoreDashboard } from '../../context/StoreDashboardContext';
import { useOptionalSellerDashboard } from '../../context/SellerDashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { buildCustomerInsights } from '../../utils/customerInsights';
import { CustomerColors, Spacing, FontSizes, BorderRadius } from '../../styles/theme';
import PaginationControl from '../../components/common/PaginationControl';

import { useTranslation, translateProductName } from '../../i18n';

export default function StoreCustomersScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { t, language } = useTranslation();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const storeDash = useOptionalStoreDashboard();
  const sellerDash = useOptionalSellerDashboard();
  const dash = (storeDash && storeDash.store) ? storeDash : ((sellerDash && sellerDash.store) ? sellerDash : (storeDash || sellerDash || {}));
  const { orders = [], storeNameByOwnerId = {} } = dash as any;
  const storeId: string | undefined = (dash as any)?.store?._id;
  const { user } = useAuth();
  // Coupons are issued by Store Owners only (enforced again by the backend).
  const canIssueCoupons = user?.role === 'store_owner' && Boolean(storeId);
  const [storeCoupons, setStoreCoupons] = useState<StoreCoupon[]>([]);
  const [couponCustomer, setCouponCustomer] = useState<{ customerId: string; name: string } | null>(null);

  useEffect(() => {
    if (!canIssueCoupons || !storeId) return;
    let cancelled = false;
    couponApi.listForStore(storeId)
      .then(res => { if (!cancelled) setStoreCoupons(res.data?.data || []); })
      .catch(() => { /* coupon history is optional; customer list keeps working */ });
    return () => { cancelled = true; };
  }, [canIssueCoupons, storeId]);

  const couponsByCustomer = useMemo(() => {
    const map: Record<string, StoreCoupon[]> = {};
    for (const cp of storeCoupons) (map[cp.customerId] ||= []).push(cp);
    return map;
  }, [storeCoupons]);
  const upsertCoupon = useCallback((cp: StoreCoupon) => {
    setStoreCoupons(list => [cp, ...list.filter(x => x.id !== cp.id)]);
  }, []);
  const [search, setSearch] = useState('');
  const [onlyRecurring, setOnlyRecurring] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 30;

  useEffect(() => {
    setCurrentPage(1);
  }, [search, onlyRecurring]);

  const customers = useMemo(() => buildCustomerInsights(orders, storeNameByOwnerId), [orders, storeNameByOwnerId]);
  const recurringCount = customers.filter((c: any) => c.isRecurring).length;

  const filtered = customers.filter((c: any) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      c.name?.toLowerCase().includes(q) ||
      c.storeName?.toLowerCase().includes(q) ||
      c.contactName?.toLowerCase().includes(q) ||
      c.phone?.includes(search) ||
      c.email?.toLowerCase().includes(q) ||
      c.customerId?.toLowerCase().includes(q);
    const matchRecurring = !onlyRecurring || c.isRecurring;
    return matchSearch && matchRecurring;
  });

  const paginatedCustomers = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString(language === 'en' ? 'en-IN' : `${language}-IN`, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Text style={styles.screenTitle}>{t('store.customersTitle') || 'Customers'}</Text>
        <View style={styles.searchBox}>
          <Search size={14} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder={t('store.searchCustomersPlaceholder')}
            placeholderTextColor={isDark ? '#94A3B8' : '#9CA3AF'}
            multiline={false}
            numberOfLines={1}
            returnKeyType="search"
          />
        </View>
      </View>
      <TouchableOpacity
        style={[styles.recurringBtn, onlyRecurring && styles.recurringBtnActive]}
        onPress={() => setOnlyRecurring(v => !v)}
      >
        <Star size={13} color={onlyRecurring ? '#fff' : (isDark ? '#9CA3AF' : CustomerColors.textSecondary)} />
        <Text style={[styles.recurringBtnText, onlyRecurring && styles.recurringBtnTextActive]}>
          {t('store.recurringOnlyBtn')} ({recurringCount})
        </Text>
      </TouchableOpacity>

      <FlatList
        data={paginatedCustomers}
        keyExtractor={c => c.key}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Users size={40} color={isDark ? '#374151' : '#E5E7EB'} />
            <Text style={styles.emptyTitle}>{t('store.noCustomersFound')}</Text>
          </View>
        }
        ListFooterComponent={
          <PaginationControl
            currentPage={currentPage}
            totalItems={filtered.length}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={setCurrentPage}
          />
        }
        renderItem={({ item: c }) => {
          const displayName =
            c.name ||
            c.contactName ||
            c.storeName ||
            (c.phone ? `+91 ${c.phone}` : '') ||
            (c.customerId ? `Buyer #${c.customerId.length > 8 ? c.customerId.slice(-6).toUpperCase() : c.customerId}` : t('store.customerFallback') || 'Customer');
          const hasSeparateContact = Boolean(c.storeName && c.contactName && c.storeName !== c.contactName);

          const metaParts = [
            c.phone ? (c.phone.startsWith('+') ? c.phone : `+91 ${c.phone}`) : null,
            c.email,
            c.address,
            c.customerId ? `${t('store.customerIdPrefix')} #${c.customerId.length > 8 ? c.customerId.slice(-6).toUpperCase() : c.customerId}` : null,
          ].filter(Boolean);

          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name} numberOfLines={1}>{displayName}</Text>
                    {c.isRecurring && (
                      <View style={styles.recurBadge}>
                        <Star size={9} color={isDark ? '#FCD34D' : '#B45309'} />
                        <Text style={styles.recurBadgeText}>{t('store.recurringBuyerBadge')}</Text>
                      </View>
                    )}
                  </View>
                  {hasSeparateContact ? (
                    <Text style={styles.contactSub} numberOfLines={1}>
                      {c.contactName}
                    </Text>
                  ) : null}
                  {metaParts.length > 0 ? (
                    <Text style={styles.meta} numberOfLines={2}>
                      {metaParts.join(' · ')}
                    </Text>
                  ) : null}
                  {c.lastOrderDate ? (
                    <Text style={styles.lastOrder}>
                      {t('store.lastOrderPrefix')} {fmtDate(c.lastOrderDate)}
                    </Text>
                  ) : null}
                </View>
                <View style={{ alignItems: 'flex-end', marginLeft: 10 }}>
                  <Text style={styles.spent}>
                    ₹{c.totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Text>
                  <Text style={styles.orderCount}>
                    {c.totalOrders} {c.totalOrders === 1 ? (t('store.orderCountLabel') || 'order') : (t('store.ordersCountLabel') || 'orders')}
                  </Text>
                </View>
              </View>

              {c.isRecurring && (
                <View style={styles.recurSection}>
                  <Text style={styles.recurLabel}>{t('store.buysRepeatedlyTitle')}</Text>
                  <View style={styles.chipRow}>
                    {c.recurringProducts.map((p: any) => (
                      <View key={p.title} style={styles.chip}>
                        <Text style={styles.chipText}>{translateProductName(p.title, language)} · {p.monthCount} {t('store.monthsCountLabel')}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.offerBtn}
                      onPress={() => navigation.navigate('NewOffer', { customerId: c.customerId || c.key, customerName: c.name })}
                    >
                      <Tag size={13} color="#fff" />
                      <Text style={styles.offerBtnText}>{t('store.createOfferBtn')}</Text>
                    </TouchableOpacity>
                    {canIssueCoupons && isAccountCustomerId(c.customerId) ? (
                      <TouchableOpacity
                        style={styles.couponBtn}
                        onPress={() => setCouponCustomer({ customerId: c.customerId, name: displayName })}
                        accessibilityRole="button"
                      >
                        <Ticket size={13} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
                        <Text style={styles.couponBtnText}>Create Coupon</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              )}

              {canIssueCoupons && isAccountCustomerId(c.customerId) && (couponsByCustomer[c.customerId] || []).length > 0 ? (
                <View style={styles.couponChips}>
                  <Text style={styles.recurLabel}>Coupons</Text>
                  {couponsByCustomer[c.customerId].slice(0, 4).map(cp => (
                    <TouchableOpacity key={cp.id} style={styles.couponChip} onPress={() => setCouponCustomer({ customerId: c.customerId, name: displayName })}>
                      <Text style={styles.couponChipCode}>{cp.code}</Text>
                      <CouponStatusPill status={cp.status} isDark={isDark} />
                      {cp.whatsapp.status === 'FAILED' ? <Text style={{ color: CustomerColors.primary, fontWeight: '800' }}>!</Text> : null}
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}
            </View>
          );
        }}
      />

      {couponCustomer && storeId ? (
        <CreateCouponModal
          visible
          onClose={() => setCouponCustomer(null)}
          isDark={isDark}
          storeId={storeId}
          customer={couponCustomer}
          existingCoupons={couponsByCustomer[couponCustomer.customerId] || []}
          onCouponsChanged={upsertCoupon}
        />
      ) : null}
    </View>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  toolbar: { padding: Spacing.md, paddingBottom: 0 },
  screenTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '800',
    color: isDark ? '#FFFFFF' : CustomerColors.black,
    marginBottom: Spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: isDark ? '#1F2937' : CustomerColors.white,
    borderWidth: 1,
    borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 0,
    textAlignVertical: 'center',
    fontSize: FontSizes.sm,
    color: isDark ? '#FFFFFF' : CustomerColors.black,
  },
  recurringBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', margin: Spacing.md, marginTop: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.pill, backgroundColor: isDark ? '#111827' : CustomerColors.white, borderWidth: 1, borderColor: isDark ? '#374151' : CustomerColors.steelBorder },
  recurringBtnActive: { backgroundColor: isDark ? '#0f766e' : CustomerColors.teal600, borderColor: isDark ? '#0f766e' : CustomerColors.teal600 },
  recurringBtnText: { fontSize: FontSizes.xs, fontWeight: '700', color: isDark ? '#9CA3AF' : CustomerColors.textSecondary },
  recurringBtnTextActive: { color: '#fff' },
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxl, gap: Spacing.sm },
  emptyTitle: { fontSize: FontSizes.base, fontWeight: '700', color: isDark ? '#E5E7EB' : '#374151' },
  card: { backgroundColor: isDark ? '#111827' : CustomerColors.white, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder, padding: Spacing.md, marginBottom: Spacing.sm },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  name: { fontSize: FontSizes.base, fontWeight: '800', color: isDark ? '#FFFFFF' : CustomerColors.black },
  recurBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: isDark ? '#78350F' : '#FFFBEB', borderWidth: 1, borderColor: isDark ? '#92400E' : '#FDE68A', borderRadius: BorderRadius.pill, paddingHorizontal: 6, paddingVertical: 2 },
  recurBadgeText: { fontSize: 9, fontWeight: '700', color: isDark ? '#FDE68A' : '#B45309' },
  contactSub: { fontSize: FontSizes.xs, fontWeight: '600', color: isDark ? '#E5E7EB' : '#374151', marginTop: 2 },
  meta: { fontSize: FontSizes.xs, color: isDark ? '#D1D5DB' : CustomerColors.textSecondary, marginTop: 3 },
  lastOrder: { fontSize: FontSizes.xs, color: isDark ? '#6B7280' : '#9CA3AF', marginTop: 4 },
  spent: { fontSize: FontSizes.base, fontWeight: '800', color: isDark ? '#2DD4BF' : CustomerColors.teal700 },
  orderCount: { fontSize: FontSizes.xs, color: isDark ? '#6B7280' : '#9CA3AF' },
  recurSection: { marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: isDark ? '#1F2937' : '#F5F5F5' },
  recurLabel: { fontSize: 10, fontWeight: '700', color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, textTransform: 'uppercase', marginBottom: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: Spacing.sm },
  chip: { backgroundColor: isDark ? '#134e4a' : '#DFF1F1', borderWidth: 1, borderColor: isDark ? '#115e59' : CustomerColors.steelBorder, borderRadius: BorderRadius.pill, paddingHorizontal: 8, paddingVertical: 4 },
  chipText: { fontSize: 11, fontWeight: '600', color: isDark ? '#2DD4BF' : CustomerColors.teal700 },
  offerBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: CustomerColors.primary, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.md },
  offerBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSizes.xs },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  couponBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: isDark ? '#111827' : CustomerColors.white, borderWidth: 1, borderColor: CustomerColors.teal600, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.md },
  couponBtnText: { color: isDark ? '#2DD4BF' : CustomerColors.teal700, fontWeight: '700', fontSize: FontSizes.xs },
  couponChips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: Spacing.sm },
  couponChip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: isDark ? '#374151' : CustomerColors.steelBorder, borderRadius: BorderRadius.md, paddingHorizontal: 6, paddingVertical: 3 },
  couponChipCode: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5, color: isDark ? '#E5E7EB' : CustomerColors.black },
});