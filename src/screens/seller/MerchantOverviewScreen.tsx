import React, { useMemo } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import {
  Package,
  Tag,
  ShoppingBag,
  IndianRupee,
  Clock,
  AlertCircle,
  TrendingUp,
  Target,
  Store,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react-native';
import { useSellerDashboard } from '../../context/SellerDashboardContext';
import { extractSellerLineItems, computeSellerAnalytics } from '../../utils/sellerAnalytics';
import { CustomerColors, Spacing, FontSizes, BorderRadius, Shadows } from '../../styles/theme';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { resolveImageUrl } from '../../utils/imageUrl';
import { useTranslation, translateProductName, translateCategory } from '../../i18n';

// Circular progress ring for the revenue target card — matches the Store
// Owner Overview page design (StoreOverviewScreen's RevenueTargetRing).
function RevenueTargetRing({
  pct,
  isDark,
}: {
  pct: number;
  isDark: boolean;
}) {
  const size = 96;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, pct));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Defs>
          <SvgLinearGradient id="merchantOverviewTargetRingGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={isDark ? '#2DD4BF' : CustomerColors.teal} />
            <Stop offset="1" stopColor={isDark ? '#0FA3B1' : '#0d9488'} />
          </SvgLinearGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isDark ? '#1E293B' : '#E2F1F3'}
          strokeWidth={strokeWidth}
        />
        {clamped > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#merchantOverviewTargetRingGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      <View
        style={{
          position: 'absolute',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            fontSize: 20,
            fontWeight: '800',
            color: isDark ? '#F8FAFC' : '#0F172A',
            letterSpacing: -0.4,
          }}
        >
          {clamped}%
        </Text>
      </View>
    </View>
  );
}

// Shared Overview tab for Wholesaler and Home Business roles — mirrors the
// Store Owner Overview page's cards and sections (store header, revenue
// target ring, revenue/stat cards, recent orders, product stock, verification
// banner), with data wiring corrected for the B2B order/product shape these
// two roles actually use (SellerOrder.items/orderStatus instead of the
// retail rawItems/offerTitle/status fields, and role-aware navigation
// targets instead of Store Owner's route names). The deeper breakdown
// tables + charts live in MerchantAnalyticsScreen.
export default function MerchantOverviewScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { t, language } = useTranslation();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const { store, offers, orders, products, storeNameByOwnerId, loading, loadError, refresh } = useSellerDashboard();

  const isWholesaler = user?.role === 'whole_saler' || user?.role === 'wholesaler';
  const settingsRoute = isWholesaler ? 'WholesalerSettings' : 'HomeBusinessSettings';
  const ordersRoute = isWholesaler ? 'WholesalerOrders' : 'HomeBusinessOrders';
  const productsRoute = isWholesaler ? 'WholesalerProducts' : 'HomeBusinessProducts';

  const lineItems = useMemo(() => extractSellerLineItems(orders, products), [orders, products]);
  const analytics = useMemo(() => computeSellerAnalytics(lineItems), [lineItems]);

  const isDelivered = (o: any) => (o.orderStatus || '').toLowerCase() === 'delivered';

  const totalRevenue = useMemo(
    () => orders.filter(isDelivered).reduce((s, o) => s + (o.totalAmount || 0), 0),
    [orders],
  );

  const monthDeliveredRevenue = useMemo(() => {
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    return orders
      .filter(o => isDelivered(o) && new Date(o.createdAt) >= monthStart)
      .reduce((s, o) => s + (o.totalAmount || 0), 0);
  }, [orders]);

  const revenueStats = useMemo(() => [
    {
      label: `${t('store.totalRevenue')} (₹)`,
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: isDark ? '#34D399' : CustomerColors.success,
    },
    {
      label: `${t('store.thisMonth')} (₹)`,
      value: `₹${monthDeliveredRevenue.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: isDark ? '#34D399' : CustomerColors.success,
    },
  ], [totalRevenue, monthDeliveredRevenue, isDark, t]);

  const gridStats = useMemo(() => {
    const activeOffers = offers.filter((o: any) => o.isActive && new Date(o.validUntil) > new Date()).length;
    // Wholesale/home-business orders start life as "Processing" (there is no
    // "Pending" status on SellerOrder), so that's the correct "awaiting
    // action" bucket here instead of Store Owner's "Pending" status.
    const pendingOrders = orders.filter((o: any) => (o.orderStatus || '').toLowerCase() === 'processing').length;
    const lowStock = products.filter((p: any) => p.totalStock < 5 && p.availability !== 'Out Of Stock').length;
    return [
      {
        label: t('store.totalProductsSold'),
        value: analytics.totalProductsSold,
        icon: TrendingUp,
        color: isDark ? '#A78BFA' : '#7C3AED',
      },
      {
        label: t('store.totalProducts'),
        value: products.length,
        icon: Package,
        color: isDark ? '#A78BFA' : '#7C3AED',
      },
      {
        label: t('store.activeOffers'),
        value: activeOffers,
        icon: Tag,
        color: isDark ? '#2DD4BF' : CustomerColors.teal700,
      },
      {
        label: t('store.totalOrders'),
        value: orders.length,
        icon: ShoppingBag,
        color: isDark ? '#60A5FA' : '#2563EB',
      },
      {
        label: t('store.pendingOrders'),
        value: pendingOrders,
        icon: Clock,
        color: pendingOrders > 0 ? (isDark ? '#F87171' : CustomerColors.primary) : (isDark ? '#9CA3AF' : '#6B7280'),
      },
      {
        label: t('store.lowStock'),
        value: lowStock,
        icon: AlertCircle,
        color: lowStock > 0 ? (isDark ? '#FBBF24' : '#D97706') : (isDark ? '#9CA3AF' : '#6B7280'),
      },
    ];
  }, [offers, orders, products, analytics.totalProductsSold, isDark, t]);

  const recentOrders = useMemo(
    () => [...orders].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5),
    [orders],
  );
  const topProducts = useMemo(
    () => [...products].sort((a: any, b: any) => b.totalStock - a.totalStock).slice(0, 4),
    [products],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={isDark ? '#2DD4BF' : CustomerColors.primary} />
      </View>
    );
  }

  const target = store?.targetRevenue || 0;
  const pct = target > 0 ? Math.min(100, Math.round((monthDeliveredRevenue / target) * 100)) : 0;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: Spacing.xxl }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} tintColor={isDark ? '#2DD4BF' : undefined} />}
      data={[]}
      keyExtractor={() => '_'}
      renderItem={null}
      ListHeaderComponent={
        <View>
          {loadError ? (
            <View style={styles.errorBanner}><Text style={styles.errorText}>{loadError}</Text></View>
          ) : null}

          {/* ── Business Brand & Logo Card ── */}
          <View style={styles.storeHeaderCard}>
            <View style={styles.storeLogoWrap}>
              {store?.logo ? (
                <Image source={{ uri: resolveImageUrl(store.logo) }} style={styles.storeLogo} />
              ) : (
                <Store size={26} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
              )}
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.storeNameText} numberOfLines={1}>
                  {store?.name || (isWholesaler ? (t('store.wholesaleMerchantConsole') || 'Wholesale Business') : (t('store.homeBusinessConsole') || 'Home Business'))}
                </Text>
                {store?.isVerified ? (
                  <CheckCircle2 size={16} color={CustomerColors.success} />
                ) : null}
              </View>
              <Text style={styles.storeCategoryText}>
                {store?.category
                  ? translateCategory(store.category, language)
                  : (isWholesaler ? 'Wholesale Supplier' : 'Home Business')}
              </Text>
              {store?.phone ? <Text style={styles.storePhoneText}>{store.phone}</Text> : null}
            </View>
          </View>

          {/* ── Revenue Target Card (Circular Progress Ring Design) ── */}
          <TouchableOpacity
            style={styles.targetCard}
            onPress={() => navigation.navigate(settingsRoute)}
            activeOpacity={0.85}
          >
            <View style={styles.targetHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Target size={16} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
                <Text style={styles.targetTitle}>{t('store.revenueTarget')}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                {target === 0 && (
                  <Text style={styles.link}>{t('store.setTarget')}</Text>
                )}
                <ChevronRight size={18} color={isDark ? '#94A3B8' : '#64748B'} />
              </View>
            </View>

            <View style={styles.targetBodyRow}>
              <RevenueTargetRing pct={pct} isDark={isDark} />
              <View style={styles.targetDetails}>
                {target > 0 ? (
                  <>
                    <Text style={styles.targetSummaryText}>
                      ₹{monthDeliveredRevenue.toLocaleString('en-IN')} {t('store.of') || 'of'} ₹{target.toLocaleString('en-IN')}
                    </Text>
                    <Text style={styles.targetSubLine}>
                      {t('store.targetAchieved')} ({t('store.thisMonth')})
                    </Text>
                    <Text style={styles.targetSubLine}>
                      {pct >= 100
                        ? 'Target achieved! Great work!'
                        : pct >= 50
                          ? "Keep going!\nYou're doing great!"
                          : 'Keep going!\nAdd offers to grow sales.'}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.targetSummaryText}>
                      {t('store.setTarget') || 'Set Monthly Target'}
                    </Text>
                    <Text style={styles.targetSubLine}>
                      {t('store.setMonthlyTargetDesc')}
                    </Text>
                  </>
                )}
              </View>
            </View>
          </TouchableOpacity>

          {/* ── Row 1: Total Revenue (1.5x), This Month Revenue (1.5x) ── */}
          <View style={styles.revenueRow}>
            {revenueStats.map(s => (
              <View key={s.label} style={styles.wideStatCard}>
                <s.icon size={20} color={s.color} />
                <Text style={[styles.wideStatValue, { color: s.color }]} numberOfLines={1} adjustsFontSizeToFit>
                  {s.value}
                </Text>
                <Text style={styles.statLabel} numberOfLines={1}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* ── Row 2: Product Sold, Total Products, Active Offers ── */}
          <View style={styles.statsRow}>
            {gridStats.slice(0, 3).map(s => (
              <View key={s.label} style={styles.statCard}>
                <s.icon size={18} color={s.color} />
                <Text style={[styles.statValue, { color: s.color }]} numberOfLines={1} adjustsFontSizeToFit>
                  {s.value}
                </Text>
                <Text style={styles.statLabel} numberOfLines={1}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* ── Row 3: Total Orders, Pending Orders, Low Stock ── */}
          <View style={[styles.statsRow, { marginBottom: Spacing.lg }]}>
            {gridStats.slice(3, 6).map(s => (
              <View key={s.label} style={styles.statCard}>
                <s.icon size={18} color={s.color} />
                <Text style={[styles.statValue, { color: s.color }]} numberOfLines={1} adjustsFontSizeToFit>
                  {s.value}
                </Text>
                <Text style={styles.statLabel} numberOfLines={1}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* ── Recent Orders Card ── */}
          <View style={styles.section}>
            <View style={styles.highlightedSectionHeader}>
              <View style={styles.highlightedTitleRow}>
                <View style={styles.sectionIconBadge}>
                  <ShoppingBag size={14} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
                </View>
                <Text style={styles.highlightedSectionTitle}>{t('store.recentOrders')}</Text>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate(ordersRoute)}>
                <Text style={styles.link}>View all</Text>
              </TouchableOpacity>
            </View>
            {recentOrders.length === 0 ? (
              <Text style={styles.emptyText}>No orders yet</Text>
            ) : (
              recentOrders.map((o: any) => (
                <View key={o._id} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listRowTitle} numberOfLines={1}>
                      {o.items && o.items.length
                        ? o.items.map((it: any) => `${it.quantity || 1}x ${translateProductName(it.title, language)}`).join(', ')
                        : 'Order'}
                    </Text>
                    <Text style={styles.listRowSub}>
                      {storeNameByOwnerId[o.buyerId] || (t('store.unknownStore') || 'Unknown Store')}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.listRowAmount}>₹{o.totalAmount}</Text>
                    <Text style={styles.listRowStatus}>{o.orderStatus}</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* ── Product Stock Card ── */}
          <View style={styles.section}>
            <View style={styles.highlightedSectionHeader}>
              <View style={styles.highlightedTitleRow}>
                <View style={styles.sectionIconBadge}>
                  <Package size={14} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
                </View>
                <Text style={styles.highlightedSectionTitle}>{t('store.productStock')}</Text>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate(productsRoute)}>
                <Text style={styles.link}>Manage</Text>
              </TouchableOpacity>
            </View>
            {topProducts.length === 0 ? (
              <Text style={styles.emptyText}>No products yet</Text>
            ) : (
              topProducts.map((p: any) => (
                <View key={p._id} style={styles.listRow}>
                  <Image source={{ uri: resolveImageUrl(p.images?.[0] || p.imageUrl) }} style={styles.productThumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listRowTitle} numberOfLines={1}>
                      {translateProductName(p.title, language)}
                    </Text>
                    <Text style={styles.listRowSub}>
                      {p.category ? translateCategory(p.category, language) : '—'}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.listRowAmount, p.totalStock < 5 && { color: isDark ? '#FBBF24' : '#D97706' }]}>
                      {p.totalStock} {t('store.left')}
                    </Text>
                    <Text style={styles.listRowSub}>₹{p.discountedPrice || p.price}</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          {!store?.isVerified && (
            <View style={styles.verificationBanner}>
              <AlertCircle size={16} color={isDark ? '#FBBF24' : '#D97706'} />
              <View style={{ flex: 1 }}>
                <Text style={styles.verificationTitle}>Business Verification Pending</Text>
                <Text style={styles.verificationText}>Our team will review and verify your business shortly.</Text>
              </View>
            </View>
          )}
        </View>
      }
    />
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
    errorBanner: {
      backgroundColor: isDark ? '#451a03' : '#FFFBEB',
      borderWidth: 1,
      borderColor: isDark ? '#78350f' : '#FDE68A',
      borderRadius: BorderRadius.md,
      padding: Spacing.md,
      marginBottom: Spacing.md,
    },
    errorText: { fontSize: FontSizes.xs, color: isDark ? '#fde68a' : '#92400E' },
    storeHeaderCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: isDark ? '#1f2937' : CustomerColors.steelBorder,
      padding: Spacing.md,
      marginBottom: Spacing.md,
      ...Shadows.card,
    },
    storeLogoWrap: {
      width: 54,
      height: 54,
      borderRadius: BorderRadius.md,
      backgroundColor: isDark ? '#1e293b' : '#DFF1F1',
      borderWidth: 1,
      borderColor: isDark ? '#334155' : '#BBD5DA',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    storeLogo: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    storeNameText: {
      fontSize: FontSizes.md,
      fontWeight: '800',
      color: isDark ? '#F8FAFC' : CustomerColors.black,
    },
    storeCategoryText: {
      fontSize: FontSizes.xs,
      color: isDark ? '#94A3B8' : CustomerColors.textSecondary,
      marginTop: 2,
    },
    storePhoneText: {
      fontSize: 11,
      color: isDark ? '#64748B' : '#6B7280',
      marginTop: 1,
    },
    // ── Revenue Target Ring Card ──
    targetCard: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
      padding: 16,
      marginBottom: Spacing.md,
      ...Shadows.card,
    },
    targetHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    targetTitle: {
      fontSize: FontSizes.base,
      fontWeight: '800',
      color: isDark ? '#F8FAFC' : '#0F172A',
    },
    targetBodyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 18,
    },
    targetDetails: {
      flex: 1,
      justifyContent: 'center',
      gap: 3,
    },
    targetSummaryText: {
      fontSize: FontSizes.sm,
      fontWeight: '800',
      color: isDark ? '#F8FAFC' : '#0F172A',
    },
    targetSubLine: {
      fontSize: 12,
      fontWeight: '500',
      color: isDark ? '#94A3B8' : '#64748B',
      lineHeight: 17,
    },
    // ── Stat Cards: Row 1 (2 x 1.5 space) + Row 2 & 3 (3 x 1 space) ──
    revenueRow: {
      flexDirection: 'row',
      gap: Spacing.sm,
      marginBottom: Spacing.sm,
    },
    wideStatCard: {
      flex: 1,
      minHeight: 96,
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
      padding: Spacing.md,
      justifyContent: 'space-between',
      ...Shadows.card,
    },
    wideStatValue: {
      fontSize: FontSizes.lg,
      fontWeight: '800',
      marginTop: 6,
    },
    statsRow: {
      flexDirection: 'row',
      gap: Spacing.sm,
      marginBottom: Spacing.sm,
    },
    statCard: {
      flex: 1,
      minHeight: 92,
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
      padding: Spacing.sm,
      ...Shadows.card,
    },
    statValue: { fontSize: FontSizes.md, fontWeight: '800', marginTop: 4 },
    statLabel: { fontSize: 10, color: isDark ? '#FFFFFF' : CustomerColors.textSecondary, marginTop: 2 },
    // ── Highlighted Recent Orders & Product Stock Cards ──
    section: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
      marginBottom: Spacing.md,
      overflow: 'hidden',
      ...Shadows.card,
    },
    highlightedSectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: Spacing.md,
      paddingVertical: 12,
      backgroundColor: isDark ? 'rgba(15, 163, 177, 0.14)' : '#EFF9FA',
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#115E59' : '#BCE3E7',
    },
    highlightedTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    sectionIconBadge: {
      width: 26,
      height: 26,
      borderRadius: 8,
      backgroundColor: isDark ? 'rgba(45, 212, 191, 0.18)' : CustomerColors.mint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    highlightedSectionTitle: {
      fontSize: FontSizes.base,
      fontWeight: '800',
      color: isDark ? '#5EEAD4' : CustomerColors.teal700,
    },
    link: { fontSize: FontSizes.xs, color: isDark ? '#2DD4BF' : CustomerColors.teal600, fontWeight: '700' },
    emptyText: { textAlign: 'center', color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, fontSize: FontSizes.sm, padding: Spacing.lg },
    listRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      padding: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1F2937' : '#F5F5F5',
    },
    productThumb: { width: 36, height: 36, borderRadius: BorderRadius.sm, backgroundColor: isDark ? '#1F2937' : '#F5F5F5' },
    listRowTitle: { fontSize: FontSizes.sm, fontWeight: '700', color: isDark ? '#FFFFFF' : CustomerColors.black },
    listRowSub: { fontSize: FontSizes.xs, color: isDark ? '#9CA3AF' : CustomerColors.textSecondary },
    listRowAmount: { fontSize: FontSizes.sm, fontWeight: '700', color: isDark ? '#2DD4BF' : CustomerColors.teal700 },
    listRowStatus: { fontSize: 10, color: isDark ? '#FFFFFF' : CustomerColors.textSecondary },
    verificationBanner: {
      flexDirection: 'row',
      gap: Spacing.sm,
      backgroundColor: isDark ? '#451a03' : '#FFFBEB',
      borderWidth: 1,
      borderColor: isDark ? '#78350f' : '#FDE68A',
      borderRadius: BorderRadius.md,
      padding: Spacing.md,
    },
    verificationTitle: { fontSize: FontSizes.sm, fontWeight: '800', color: isDark ? '#fde68a' : '#92400E' },
    verificationText: { fontSize: FontSizes.xs, color: isDark ? '#fde68a' : '#92400E', marginTop: 2 },
  });
