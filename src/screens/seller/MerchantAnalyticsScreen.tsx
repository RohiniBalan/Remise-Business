import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  Modal,
  FlatList,
  Platform,
  Pressable,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LineChart, BarChart, PieChart } from 'react-native-gifted-charts';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Calendar,
  Check,
  ChevronDown,
  TrendingUp,
  X,
} from 'lucide-react-native';
import { useSellerDashboard } from '../../context/SellerDashboardContext';
import { useTheme } from '../../context/ThemeContext';
import {
  CustomerColors,
  Spacing,
  FontSizes,
  BorderRadius,
} from '../../styles/theme';
import { extractSellerLineItems } from '../../utils/sellerAnalytics';
// Reused as-is from the Store Owner side: computeAnalytics/buildTrend/getDateRange
// are generic over the shared LineItem shape ({ productTitle, category, brand,
// qty, revenue, createdAt }), which extractSellerLineItems already produces —
// only the line-item *extraction* differs (wholesale orders carry a flat
// `items` array with a productId, not retail's rawItems/offerTitle split).
import {
  computeAnalytics,
  buildTrend,
  getDateRange,
  DateRangeKey,
} from '../store/analytics';
import { mergeCategories } from '../../utils/storeCategories';
import { useHiddenCategories, filterVisibleCategories } from '../../utils/hiddenCategories';
import { useTranslation, translateProductName, translateCategory } from '../../i18n';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_HORIZONTAL_PAD = Spacing.md * 2 + 18 * 2;
const Y_AXIS_LABEL_WIDTH = 44;
const CATEGORY_LABEL_WIDTH = 72;

const CHART_WIDTH = Math.max(200, SCREEN_WIDTH - CARD_HORIZONTAL_PAD - Y_AXIS_LABEL_WIDTH);
const HBAR_CHART_WIDTH = Math.max(180, SCREEN_WIDTH - CARD_HORIZONTAL_PAD - CATEGORY_LABEL_WIDTH - 16);

const PIE_COLORS = [
  '#0FA3B1',
  '#0d9488',
  '#FF4D4D',
  '#F59E0B',
  '#3B82F6',
  '#EC4899',
];

function formatYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseYmd(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date();
}

function ScoreRing({
  percent,
  valueText,
  subText,
  isDark,
}: {
  percent: number;
  valueText: string;
  subText: string;
  isDark: boolean;
}) {
  const size = 116;
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Defs>
          <SvgLinearGradient id="merchantAnalyticsRingGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={isDark ? '#2DD4BF' : CustomerColors.teal} />
            <Stop offset="1" stopColor={isDark ? '#0FA3B1' : '#0d9488'} />
          </SvgLinearGradient>
        </Defs>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isDark ? '#1E293B' : '#E2F1F3'}
          strokeWidth={strokeWidth}
        />
        {/* Active progress arc */}
        {clamped > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#merchantAnalyticsRingGrad)"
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
          paddingHorizontal: 10,
        }}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            fontSize: 24,
            fontWeight: '800',
            color: isDark ? '#F8FAFC' : '#0F172A',
            letterSpacing: -0.5,
          }}
        >
          {valueText}
        </Text>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 10,
            fontWeight: '600',
            color: isDark ? '#94A3B8' : '#64748B',
            marginTop: 1,
          }}
        >
          {subText}
        </Text>
      </View>
    </View>
  );
}

function SelectField({
  label,
  value,
  placeholder,
  options,
  disabled,
  onSelect,
  isDark,
  styles,
}: {
  label: string;
  value: string;
  placeholder: string;
  options: { key: string; label: string }[];
  disabled?: boolean;
  onSelect: (key: string, label: string) => void;
  isDark: boolean;
  styles: any;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity
        style={[styles.selectInput, disabled && styles.selectDisabled]}
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled}
        activeOpacity={0.75}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.selectMicroLabel} numberOfLines={1}>
            {label}
          </Text>
          <Text style={value ? styles.selectValue : styles.selectPlaceholder} numberOfLines={1}>
            {value || placeholder}
          </Text>
        </View>
        <ChevronDown size={15} color={isDark ? '#94A3B8' : '#64748B'} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={styles.modalSheet} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <X size={20} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={options}
              keyExtractor={item => item.key}
              style={{ maxHeight: 400 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    onSelect(item.key, item.label);
                    setOpen(false);
                  }}
                >
                  <Text style={[styles.modalItemText, item.label === value && styles.modalItemTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.modalEmpty}>No options found</Text>}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// Shared Analytics tab for Wholesaler and Home Business roles — mirrors the
// Store Owner Analytics page's cards and sections (date-range + category/
// product filters, Sales Performance ring, Sales Trend chart, Category
// Breakdown donut, Top/Least Selling Products, Brand-wise Revenue chart,
// Revenue by Month chart, Best Sales Day), with the line-item extraction
// swapped for the B2B wholesale order shape (SellerOrder.items by productId,
// not retail's rawItems/offerTitle split) via extractSellerLineItems; the
// aggregation logic (computeAnalytics/buildTrend/getDateRange) is shape-
// compatible and reused directly from the Store Owner side.
export default function MerchantAnalyticsScreen() {
  const { isDark } = useTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const { t, language } = useTranslation();
  const {
    store,
    orders,
    products,
    categories = [],
    loading,
    refresh,
  } = useSellerDashboard() as any;

  const [range, setRange] = useState<DateRangeKey>('month');
  const [rangeModalOpen, setRangeModalOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; right: number }>({
    top: 112,
    right: Spacing.md,
  });
  const rangeBtnRef = useRef<View>(null);
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [activeDatePicker, setActiveDatePicker] = useState<'from' | 'to' | null>(null);
  const [category, setCategory] = useState('');
  const [productFilter, setProductFilter] = useState('');
  const [granularity, setGranularity] = useState<
    'daily' | 'weekly' | 'monthly'
  >('daily');

  const openRangeDropdown = () => {
    if (rangeBtnRef.current) {
      rangeBtnRef.current.measureInWindow((x, y, width, height) => {
        setDropdownPos({
          top: y + height + 6,
          right: Math.max(Spacing.md, SCREEN_WIDTH - (x + width)),
        });
        setRangeModalOpen(true);
      });
    } else {
      setRangeModalOpen(true);
    }
  };

  const handleCustomDateChange = (event: any, selectedDate?: Date) => {
    const target = activeDatePicker;
    if (Platform.OS !== 'ios') {
      setActiveDatePicker(null);
    }
    if (event?.type === 'set' && selectedDate && target) {
      const formatted = formatYmd(selectedDate);
      setCustom(prev => ({ ...prev, [target]: formatted }));
    }
  };

  const hiddenCats = useHiddenCategories();
  const mergedCategories = useMemo(() => mergeCategories(categories || []), [categories]);
  const visibleCategories = useMemo(
    () => filterVisibleCategories(mergedCategories, hiddenCats, c => c.name),
    [mergedCategories, hiddenCats],
  );
  const categoryOptions = useMemo(
    () => [
      { key: '', label: t('store.allCategories') || 'All Categories' },
      ...visibleCategories.map((c: any) => ({ key: c.name, label: translateCategory(c.name, language) })),
    ],
    [visibleCategories, language, t],
  );

  useEffect(() => {
    if (category && !visibleCategories.some((c: any) => c.name === category)) {
      setCategory('');
    }
  }, [category, visibleCategories]);
  const productOptions = useMemo(
    () => [
      { key: '', label: t('store.allProducts') || 'All Products' },
      ...products.map((p: any) => ({ key: p.title, label: translateProductName(p.title, language) })),
    ],
    [products, language, t],
  );

  const rangeOptions = useMemo(
    () => [
      { key: 'today' as const, label: t('store.today') || 'Today' },
      { key: 'week' as const, label: t('store.thisWeek') || 'This Week' },
      { key: 'month' as const, label: t('store.thisMonth') || 'This Month' },
      { key: 'lastMonth' as const, label: t('store.lastMonth') || 'Last Month' },
      { key: 'custom' as const, label: t('store.custom') || t('store.customRange') || 'Custom' },
    ],
    [t],
  );

  const activeRangeLabel = useMemo(
    () => rangeOptions.find(o => o.key === range)?.label || 'This Month',
    [rangeOptions, range],
  );

  const granularityOptions = useMemo(
    () => [
      { key: 'daily' as const, label: t('store.daily') || 'Daily' },
      { key: 'weekly' as const, label: t('store.weekly') || 'Weekly' },
      { key: 'monthly' as const, label: t('store.monthly') || 'Monthly' },
    ],
    [t],
  );

  const analytics = useMemo(() => {
    if (range === 'custom' && (!custom.from || !custom.to)) return null;

    const { from, to } = getDateRange(range, custom);
    const filteredOrders = orders.filter((o: any) => {
      const d = new Date(o.createdAt);
      return d >= from && d <= to;
    });

    let items = extractSellerLineItems(filteredOrders, products);
    if (category) items = items.filter(i => i.category === category);
    if (productFilter)
      items = items.filter(i => i.productTitle === productFilter);

    return computeAnalytics(items);
  }, [orders, products, range, custom, category, productFilter]);

  // Previous equivalent period comparison (purely derived from existing helpers)
  const previousSoldCount = useMemo(() => {
    if (range === 'custom' && (!custom.from || !custom.to)) return 0;
    const { from, to } = getDateRange(range, custom);
    const durationMs = Math.max(24 * 60 * 60 * 1000, to.getTime() - from.getTime());
    const prevTo = new Date(from.getTime() - 1);
    const prevFrom = new Date(prevTo.getTime() - durationMs);
    const prevOrders = orders.filter((o: any) => {
      const d = new Date(o.createdAt);
      return d >= prevFrom && d <= prevTo;
    });
    let items = extractSellerLineItems(prevOrders, products);
    if (category) items = items.filter(i => i.category === category);
    if (productFilter) items = items.filter(i => i.productTitle === productFilter);
    return computeAnalytics(items).totalProductsSold;
  }, [orders, products, range, custom, category, productFilter]);

  const trend = useMemo(
    () => (analytics ? buildTrend(analytics.byDay, granularity) : []),
    [analytics, granularity],
  );

  const lineData = useMemo(
    () =>
      trend.map(item => ({
        value: item.revenue,
        label: item.label.length >= 10 ? item.label.slice(5) : item.label,
      })),
    [trend],
  );

  const lineSpacing = useMemo(() => {
    if (lineData.length <= 1) return 60;
    const usable = Math.max(120, CHART_WIDTH - 48);
    if (lineData.length <= 5) {
      return Math.floor(usable / Math.max(1, lineData.length - 1));
    }
    return Math.max(46, Math.floor(usable / (lineData.length - 1)));
  }, [lineData.length]);

  const brandBarData = useMemo(
    () =>
      (analytics?.brandWise || []).map(b => {
        const rawLabel = b.brand === 'Unknown' ? (t('store.unknown') || 'Unknown') : b.brand;
        const label = rawLabel.length > 11 ? `${rawLabel.slice(0, 10)}…` : rawLabel;
        return {
          value: b.revenue,
          label,
          labelTextStyle: { fontSize: 10, color: isDark ? '#CBD5E1' : '#334155', fontWeight: '600' as const },
        };
      }),
    [analytics, isDark, t],
  );

  const monthBarData = useMemo(
    () =>
      (analytics?.revenueByMonth || []).map(m => ({
        value: m.revenue,
        label: m.month.slice(5),
      })),
    [analytics],
  );

  const totalCategoryRevenue = useMemo(
    () => (analytics?.categoryWise || []).reduce((sum, c) => sum + c.revenue, 0),
    [analytics],
  );

  const pieData = useMemo(
    () =>
      (analytics?.categoryWise || []).map((c, i) => ({
        value: c.revenue,
        color: PIE_COLORS[i % PIE_COLORS.length],
        text: translateCategory(c.name, language),
        pct: totalCategoryRevenue > 0 ? Math.round((c.revenue / totalCategoryRevenue) * 100) : 0,
      })),
    [analytics, language, totalCategoryRevenue],
  );

  const totalStock = useMemo(
    () => (products || []).reduce((sum: number, p: any) => sum + (Number(p.totalStock) || 0), 0),
    [products],
  );

  const ringProgress = useMemo(() => {
    if (!analytics) return 0;
    const target = Number(store?.targetRevenue) || 0;
    if (target > 0) {
      return Math.min(100, Math.round((analytics.totalRevenue / target) * 100));
    }
    const denom = analytics.totalProductsSold + totalStock;
    if (denom > 0 && analytics.totalProductsSold > 0) {
      return Math.max(15, Math.min(100, Math.round((analytics.totalProductsSold / denom) * 100)));
    }
    return analytics.totalProductsSold > 0 ? 70 : 0;
  }, [analytics, store?.targetRevenue, totalStock]);

  const growthInfo = useMemo(() => {
    if (!analytics) return { dir: 'flat' as const, label: '0%' };
    const current = analytics.totalProductsSold;
    if (previousSoldCount === 0) {
      return current > 0
        ? { dir: 'up' as const, label: `+${current}` }
        : { dir: 'flat' as const, label: '0%' };
    }
    const diffPct = Math.round(((current - previousSoldCount) / previousSoldCount) * 100);
    if (diffPct > 0) return { dir: 'up' as const, label: `${diffPct}%` };
    if (diffPct < 0) return { dir: 'down' as const, label: `${Math.abs(diffPct)}%` };
    return { dir: 'flat' as const, label: '0%' };
  }, [analytics, previousSoldCount]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={isDark ? '#2DD4BF' : CustomerColors.primary} />
      </View>
    );
  }

  const comparisonLabel =
    range === 'today'
      ? 'vs yesterday'
      : range === 'week'
        ? 'vs last week'
        : range === 'month'
          ? 'vs last month'
          : range === 'lastMonth'
            ? 'vs prior month'
            : 'vs previous period';

  const rawPageTitle = t('admin.analytics') || 'Analytics';
  const pageTitle = rawPageTitle.charAt(0).toUpperCase() + rawPageTitle.slice(1);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={false}
          onRefresh={refresh}
          tintColor={isDark ? '#2DD4BF' : CustomerColors.teal}
        />
      }
    >
      {/* ── Top Title + Calendar Range Dropdown ── */}
      <View style={styles.pageHeaderRow}>
        <Text style={styles.pageTitle}>{pageTitle}</Text>
        <View ref={rangeBtnRef} collapsable={false}>
          <TouchableOpacity
            style={styles.rangeDropdownBtn}
            onPress={openRangeDropdown}
            activeOpacity={0.8}
          >
            <Calendar size={14} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
            <Text style={styles.rangeDropdownText}>{activeRangeLabel}</Text>
            <ChevronDown
              size={14}
              color={isDark ? '#94A3B8' : '#64748B'}
              style={rangeModalOpen ? { transform: [{ rotate: '180deg' }] } : undefined}
            />
          </TouchableOpacity>
        </View>
      </View>

      {range === 'custom' && (
        <View style={styles.customCard}>
          <Text style={styles.customLabel}>{t('store.dateRange') || 'Custom Date Range'}</Text>
          <View style={styles.customRow}>
            <TouchableOpacity
              style={styles.datePickerField}
              onPress={() => setActiveDatePicker('from')}
              activeOpacity={0.75}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.selectMicroLabel}>From</Text>
                <Text
                  style={custom.from ? styles.selectValue : styles.selectPlaceholder}
                  numberOfLines={1}
                >
                  {custom.from || 'Select date'}
                </Text>
              </View>
              <Calendar size={15} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.datePickerField}
              onPress={() => setActiveDatePicker('to')}
              activeOpacity={0.75}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.selectMicroLabel}>To</Text>
                <Text
                  style={custom.to ? styles.selectValue : styles.selectPlaceholder}
                  numberOfLines={1}
                >
                  {custom.to || 'Select date'}
                </Text>
              </View>
              <Calendar size={15} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
            </TouchableOpacity>
          </View>

          {activeDatePicker && Platform.OS === 'android' && (
            <DateTimePicker
              value={parseYmd(activeDatePicker === 'from' ? custom.from : custom.to)}
              mode="date"
              display="default"
              minimumDate={
                activeDatePicker === 'to' && custom.from
                  ? parseYmd(custom.from)
                  : undefined
              }
              maximumDate={
                activeDatePicker === 'from' && custom.to
                  ? parseYmd(custom.to)
                  : new Date()
              }
              onChange={handleCustomDateChange}
            />
          )}

          {activeDatePicker && Platform.OS === 'ios' && (
            <Modal
              visible
              transparent
              animationType="fade"
              onRequestClose={() => setActiveDatePicker(null)}
            >
              <Pressable
                style={styles.iosPickerBackdrop}
                onPress={() => setActiveDatePicker(null)}
              >
                <Pressable style={styles.iosPickerCard} onPress={() => {}}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {activeDatePicker === 'from' ? 'From Date' : 'To Date'}
                    </Text>
                    <TouchableOpacity onPress={() => setActiveDatePicker(null)}>
                      <Text style={styles.iosDoneText}>Done</Text>
                    </TouchableOpacity>
                  </View>
                  <DateTimePicker
                    value={parseYmd(activeDatePicker === 'from' ? custom.from : custom.to)}
                    mode="date"
                    display="spinner"
                    minimumDate={
                      activeDatePicker === 'to' && custom.from
                        ? parseYmd(custom.from)
                        : undefined
                    }
                    maximumDate={
                      activeDatePicker === 'from' && custom.to
                        ? parseYmd(custom.to)
                        : new Date()
                    }
                    onChange={handleCustomDateChange}
                  />
                </Pressable>
              </Pressable>
            </Modal>
          )}
        </View>
      )}

      {/* ── Compact Category / Product Filters ── */}
      <View style={styles.dropdownRow}>
        <SelectField
          label={t('store.category') || 'Category'}
          value={category ? translateCategory(category, language) : ''}
          placeholder={t('store.allCategories') || 'All Categories'}
          options={categoryOptions}
          onSelect={key => setCategory(key)}
          isDark={isDark}
          styles={styles}
        />
        <SelectField
          label={t('store.productHeader') || 'Product'}
          value={productFilter ? translateProductName(productFilter, language) : ''}
          placeholder={t('store.allProducts') || 'All Products'}
          options={productOptions}
          onSelect={key => setProductFilter(key)}
          isDark={isDark}
          styles={styles}
        />
      </View>

      {!analytics ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Enter both custom dates to see analytics.
          </Text>
        </View>
      ) : (
        <>
          {/* ── 1. Hero Sales Performance Ring Card ── */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t('store.totalProductsSold') || 'Sales Performance'}
            </Text>
            <View style={styles.scoreRow}>
              <ScoreRing
                percent={ringProgress}
                valueText={String(analytics.totalProductsSold)}
                subText={t('store.qtyHeader') || 'Units Sold'}
                isDark={isDark}
              />

              <View style={styles.scoreDetails}>
                <View style={styles.growthRow}>
                  {growthInfo.dir === 'down' ? (
                    <ArrowDownRight size={17} color={CustomerColors.primary} />
                  ) : (
                    <ArrowUpRight size={17} color="#16A34A" />
                  )}
                  <Text
                    style={[
                      styles.growthValue,
                      growthInfo.dir === 'down' && { color: CustomerColors.primary },
                    ]}
                  >
                    {growthInfo.label}
                  </Text>
                </View>
                <Text style={styles.growthSub}>{comparisonLabel}</Text>

                <View style={styles.revenueInlineWrap}>
                  <Text style={styles.revenueInlineLabel}>
                    {t('store.revenueHeader') || 'Revenue'}
                  </Text>
                  <Text style={styles.revenueInlineValue}>
                    ₹{analytics.totalRevenue.toLocaleString('en-IN')}
                  </Text>
                </View>
                <Text style={styles.encouragementText}>
                  {analytics.totalProductsSold > 0
                    ? "You're on the right track!"
                    : 'Start adding offers to boost sales.'}
                </Text>
              </View>
            </View>
          </View>

          {/* ── 2. Sales Trend Smooth Area Chart Card ── */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>{t('store.salesTrend') || 'Sales Trend'}</Text>
              <View style={styles.segmentWrap}>
                {granularityOptions.map(g => {
                  const active = granularity === g.key;
                  return (
                    <TouchableOpacity
                      key={g.key}
                      onPress={() => setGranularity(g.key)}
                      activeOpacity={0.8}
                      style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.segmentText,
                          active && styles.segmentTextActive,
                        ]}
                      >
                        {g.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {lineData.length === 0 ? (
              <View style={styles.emptyChartBox}>
                <TrendingUp size={24} color={isDark ? '#475569' : '#94A3B8'} />
                <Text style={styles.emptyText}>{t('store.noData') || 'No data for this range.'}</Text>
              </View>
            ) : (
              <View style={styles.chartWrap}>
                <LineChart
                  data={lineData}
                  areaChart
                  curved
                  width={CHART_WIDTH}
                  height={176}
                  spacing={lineSpacing}
                  color={isDark ? '#2DD4BF' : CustomerColors.teal}
                  thickness={2.6}
                  startFillColor={isDark ? '#2DD4BF' : CustomerColors.teal}
                  endFillColor={isDark ? '#0B1220' : '#FFFFFF'}
                  startOpacity={isDark ? 0.30 : 0.26}
                  endOpacity={0.02}
                  dataPointsColor={isDark ? '#2DD4BF' : CustomerColors.teal700}
                  dataPointsRadius={4}
                  xAxisColor={isDark ? '#1E293B' : '#E2E8F0'}
                  yAxisColor="transparent"
                  yAxisThickness={0}
                  xAxisThickness={1}
                  rulesType="dashed"
                  dashWidth={4}
                  dashGap={4}
                  rulesColor={isDark ? '#1E293B' : '#E2E8F0'}
                  xAxisLabelTextStyle={{
                    fontSize: 10,
                    fontWeight: '600',
                    color: isDark ? '#94A3B8' : '#64748B',
                    width: 46,
                    textAlign: 'center',
                  }}
                  yAxisTextStyle={{
                    fontSize: 10,
                    fontWeight: '600',
                    color: isDark ? '#94A3B8' : '#64748B',
                  }}
                  noOfSections={4}
                  yAxisLabelWidth={Y_AXIS_LABEL_WIDTH}
                  initialSpacing={24}
                  endSpacing={24}
                />
              </View>
            )}
          </View>

          {/* ── 3. Category Breakdown Donut Card ── */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t('store.categoryWiseSales') || 'Category Breakdown'}
            </Text>
            {pieData.length === 0 ? (
              <Text style={styles.emptyText}>{t('store.noData') || 'No data'}</Text>
            ) : (
              <View style={styles.donutRow}>
                <View style={styles.donutWrap}>
                  <PieChart
                    data={pieData}
                    donut
                    radius={58}
                    innerRadius={37}
                    innerCircleColor={isDark ? '#111827' : '#FFFFFF'}
                    strokeWidth={1.5}
                    strokeColor={isDark ? '#111827' : '#FFFFFF'}
                  />
                </View>
                <View style={styles.donutLegend}>
                  {pieData.map((d, i) => (
                    <View key={i} style={styles.donutLegendRow}>
                      <View style={[styles.legendDot, { backgroundColor: d.color }]} />
                      <Text style={styles.legendText} numberOfLines={1}>
                        {d.text}
                      </Text>
                      <Text style={styles.legendPct}>{d.pct}%</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* ── 4. Top / Least Selling Products Cards ── */}
          {[
            { title: t('store.topSellingProducts') || 'Top Selling Products', rows: analytics.topProducts, isTop: true },
            { title: t('store.leastSellingProducts') || 'Least Selling Products', rows: analytics.leastProducts, isTop: false },
          ].map(({ title, rows, isTop }) => (
            <View key={title} style={styles.card}>
              <Text style={styles.cardTitle}>{title}</Text>
              {rows.length === 0 ? (
                <Text style={styles.emptyText}>{t('store.noData') || 'No data'}</Text>
              ) : (
                rows.map((r: any, idx: number) => (
                  <View
                    key={`${r.title}-${r.brand}`}
                    style={[
                      styles.productRow,
                      idx === 0 && { borderTopWidth: 0, paddingTop: 4 },
                    ]}
                  >
                    <View
                      style={[
                        styles.rankBadge,
                        {
                          backgroundColor: isTop
                            ? (isDark ? 'rgba(15, 163, 177, 0.18)' : CustomerColors.mint)
                            : (isDark ? 'rgba(255, 77, 77, 0.16)' : '#FFE8E8'),
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.rankBadgeText,
                          {
                            color: isTop
                              ? (isDark ? '#2DD4BF' : CustomerColors.teal700)
                              : CustomerColors.primary,
                          },
                        ]}
                      >
                        {idx + 1}
                      </Text>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.productRowTitle} numberOfLines={1}>
                        {translateProductName(r.title, language)}
                      </Text>
                      <Text style={styles.productRowSub} numberOfLines={1}>
                        {r.brand === 'Unknown' ? (t('store.unknown') || 'Unknown') : r.brand}
                      </Text>
                    </View>
                    <View style={styles.qtyChip}>
                      <Text style={styles.qtyChipText}>
                        {t('store.qtyHeader') || 'Qty'} {r.qty}
                      </Text>
                    </View>
                    <Text style={styles.productRowRevenue}>
                      ₹{r.revenue.toLocaleString('en-IN')}
                    </Text>
                  </View>
                ))
              )}
            </View>
          ))}

          {/* ── 5. Brand-wise Revenue Bar Chart ── */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t('store.brandWiseRevenue') || 'Brand-wise Revenue'}
            </Text>
            {brandBarData.length === 0 ? (
              <Text style={styles.emptyText}>{t('store.noData') || 'No data'}</Text>
            ) : (
              <View style={styles.chartWrap}>
                <BarChart
                  data={brandBarData}
                  horizontal
                  width={HBAR_CHART_WIDTH}
                  height={Math.max(180, brandBarData.length * 38)}
                  frontColor={isDark ? '#2DD4BF' : CustomerColors.teal}
                  barBorderRadius={6}
                  yAxisTextStyle={{ fontSize: 10, color: isDark ? '#94A3B8' : '#64748B' }}
                  xAxisLabelTextStyle={{ fontSize: 10, color: isDark ? '#94A3B8' : '#64748B' }}
                  rulesType="dashed"
                  rulesColor={isDark ? '#1E293B' : '#E2E8F0'}
                  yAxisLabelWidth={CATEGORY_LABEL_WIDTH}
                  xAxisLabelsVerticalShift={36}
                  shiftX={24}
                  labelsDistanceFromXaxis={24}
                  initialSpacing={12}
                  spacing={20}
                  barWidth={20}
                />
              </View>
            )}
          </View>

          {/* ── 6. Revenue by Month Bar Chart ── */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t('store.revenueByMonth') || 'Revenue by Month'}
            </Text>
            {monthBarData.length === 0 ? (
              <Text style={styles.emptyText}>{t('store.noData') || 'No data'}</Text>
            ) : (
              <View style={styles.chartWrap}>
                <BarChart
                  data={monthBarData}
                  width={CHART_WIDTH}
                  height={176}
                  frontColor={isDark ? '#2DD4BF' : CustomerColors.teal600}
                  barBorderTopLeftRadius={6}
                  barBorderTopRightRadius={6}
                  xAxisColor={isDark ? '#1E293B' : '#E2E8F0'}
                  yAxisThickness={0}
                  rulesType="dashed"
                  rulesColor={isDark ? '#1E293B' : '#E2E8F0'}
                  xAxisLabelTextStyle={{ fontSize: 10, color: isDark ? '#94A3B8' : '#64748B' }}
                  yAxisTextStyle={{ fontSize: 10, color: isDark ? '#94A3B8' : '#64748B' }}
                  yAxisLabelWidth={Y_AXIS_LABEL_WIDTH}
                  initialSpacing={16}
                  endSpacing={16}
                />
              </View>
            )}
          </View>

          {/* ── 7. Best Sales Day Highlight Card ── */}
          {analytics.bestDay && (
            <View style={styles.bestDayCard}>
              <View style={styles.bestDayIconWrap}>
                <Award size={22} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bestDayTitle}>
                  {t('store.bestSalesDay') || 'Best Sales Day'}
                </Text>
                <Text style={styles.bestDayDate}>
                  {new Date(analytics.bestDay.date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>
                <Text style={styles.bestDaySub}>
                  {(t('store.revenueHeader') || 'Revenue')}: ₹{analytics.bestDay.revenue.toLocaleString('en-IN')} ·{' '}
                  {(t('store.orders') || 'Orders')}: {analytics.bestDay.orders}
                </Text>
              </View>
            </View>
          )}
        </>
      )}

      {/* Anchored Timeline Dropdown Menu */}
      <Modal
        visible={rangeModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setRangeModalOpen(false)}
      >
        <Pressable
          style={styles.dropdownBackdrop}
          onPress={() => setRangeModalOpen(false)}
        >
          <View
            style={[
              styles.dropdownMenu,
              { top: dropdownPos.top, right: dropdownPos.right },
            ]}
          >
            {rangeOptions.map((opt, idx) => {
              const active = range === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.dropdownMenuItem,
                    idx === rangeOptions.length - 1 && { borderBottomWidth: 0 },
                    active && styles.dropdownMenuItemActive,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    setRange(opt.key);
                    setRangeModalOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownMenuText,
                      active && styles.dropdownMenuTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {active && (
                    <Check
                      size={15}
                      color={isDark ? '#2DD4BF' : CustomerColors.teal700}
                      strokeWidth={2.6}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const getStyles = (isDark: boolean) => {
  const cardSurface = isDark ? '#111827' : '#FFFFFF';
  const cardShadow = isDark
    ? {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 14,
        elevation: 6,
      }
    : {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
        elevation: 4,
      };

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
    },
    scrollContent: {
      paddingHorizontal: Spacing.md,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.xxl + 12,
    },

    // ── Header row ──
    pageHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    pageTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: isDark ? '#F8FAFC' : '#0F172A',
      letterSpacing: -0.3,
    },
    rangeDropdownBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: cardSurface,
      borderRadius: BorderRadius.pill,
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: isDark ? '#1E293B' : '#E2EEF0',
      ...cardShadow,
    },
    rangeDropdownText: {
      fontSize: 12,
      fontWeight: '700',
      color: isDark ? '#E2E8F0' : '#1E293B',
    },

    // ── Anchored timeline dropdown menu ──
    dropdownBackdrop: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    dropdownMenu: {
      position: 'absolute',
      minWidth: 168,
      backgroundColor: cardSurface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: isDark ? '#334155' : '#DCE7EA',
      overflow: 'hidden',
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.35 : 0.14,
      shadowRadius: 18,
      elevation: 10,
    },
    dropdownMenuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1E293B' : '#F1F5F9',
    },
    dropdownMenuItemActive: {
      backgroundColor: isDark ? 'rgba(45, 212, 191, 0.12)' : '#EFF9FA',
    },
    dropdownMenuText: {
      fontSize: 13,
      fontWeight: '600',
      color: isDark ? '#E2E8F0' : '#334155',
    },
    dropdownMenuTextActive: {
      color: isDark ? '#2DD4BF' : CustomerColors.teal700,
      fontWeight: '700',
    },

    // ── Custom date range picker cards ──
    customCard: {
      backgroundColor: cardSurface,
      borderRadius: 18,
      padding: 14,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: isDark ? '#1E293B' : '#E6EFF1',
      ...cardShadow,
    },
    customLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: isDark ? '#94A3B8' : '#64748B',
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    customRow: { flexDirection: 'row', gap: 10 },
    datePickerField: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 6,
      backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
      borderWidth: 1,
      borderColor: isDark ? '#334155' : '#DCE7EA',
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    iosPickerBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      justifyContent: 'center',
      padding: Spacing.lg,
    },
    iosPickerCard: {
      backgroundColor: cardSurface,
      borderRadius: 18,
      overflow: 'hidden',
      paddingBottom: Spacing.sm,
    },
    iosDoneText: {
      fontSize: FontSizes.sm,
      fontWeight: '800',
      color: isDark ? '#2DD4BF' : CustomerColors.teal700,
    },

    // ── Category / Product filter dropdowns ──
    dropdownRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 14,
    },
    selectInput: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: cardSurface,
      borderWidth: 1,
      borderColor: isDark ? '#1E293B' : '#E6EFF1',
      borderRadius: 14,
      paddingHorizontal: 13,
      paddingVertical: 9,
      gap: 6,
      ...cardShadow,
    },
    selectDisabled: { opacity: 0.5 },
    selectMicroLabel: {
      fontSize: 9.5,
      fontWeight: '700',
      color: isDark ? '#64748B' : '#94A3B8',
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    selectValue: {
      fontSize: 12.5,
      color: isDark ? '#F8FAFC' : '#0F172A',
      fontWeight: '700',
      marginTop: 1,
    },
    selectPlaceholder: {
      fontSize: 12.5,
      color: isDark ? '#94A3B8' : '#64748B',
      fontWeight: '600',
      marginTop: 1,
    },

    // ── Shared modern card ──
    card: {
      backgroundColor: cardSurface,
      borderRadius: 20,
      padding: 18,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: isDark ? '#1E293B' : 'rgba(187, 213, 218, 0.45)',
      overflow: 'hidden',
      ...cardShadow,
    },
    cardHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      rowGap: 8,
      columnGap: 8,
      marginBottom: 14,
    },
    cardTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: isDark ? '#F8FAFC' : '#0F172A',
      marginBottom: 12,
    },

    // ── Hero score ring card ──
    scoreRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 20,
      paddingVertical: 4,
    },
    scoreDetails: {
      flex: 1,
      justifyContent: 'center',
    },
    growthRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    growthValue: {
      fontSize: 17,
      fontWeight: '800',
      color: '#16A34A',
    },
    growthSub: {
      fontSize: 12,
      fontWeight: '500',
      color: isDark ? '#94A3B8' : '#64748B',
      marginTop: 1,
    },
    revenueInlineWrap: {
      marginTop: 10,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#1E293B' : '#F1F5F9',
    },
    revenueInlineLabel: {
      fontSize: 10,
      fontWeight: '700',
      color: isDark ? '#64748B' : '#94A3B8',
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    revenueInlineValue: {
      fontSize: 16,
      fontWeight: '800',
      color: isDark ? '#2DD4BF' : CustomerColors.teal700,
      marginTop: 1,
    },
    encouragementText: {
      fontSize: 11.5,
      fontWeight: '500',
      color: isDark ? '#94A3B8' : '#64748B',
      marginTop: 6,
    },

    // ── Segmented toggle inside Sales Trend ──
    segmentWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
      borderRadius: BorderRadius.pill,
      padding: 3,
      marginBottom: 12,
    },
    segmentBtn: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: BorderRadius.pill,
    },
    segmentBtnActive: {
      backgroundColor: isDark ? '#0f766e' : CustomerColors.teal600,
    },
    segmentText: {
      fontSize: 11,
      fontWeight: '600',
      color: isDark ? '#94A3B8' : '#475569',
    },
    segmentTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    chartWrap: {
      alignItems: 'center',
      paddingTop: 4,
      overflow: 'hidden',
    },
    emptyChartBox: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 30,
      gap: 6,
    },

    // ── Donut breakdown row ──
    donutRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 18,
      paddingVertical: 4,
    },
    donutWrap: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    donutLegend: {
      flex: 1,
      gap: 9,
    },
    donutLegendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    legendDot: {
      width: 9,
      height: 9,
      borderRadius: 4.5,
    },
    legendText: {
      flex: 1,
      fontSize: 12.5,
      fontWeight: '600',
      color: isDark ? '#E2E8F0' : '#334155',
    },
    legendPct: {
      fontSize: 12.5,
      fontWeight: '800',
      color: isDark ? '#F8FAFC' : '#0F172A',
    },

    // ── Product rows ──
    productRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#1E293B' : '#F1F5F9',
    },
    rankBadge: {
      width: 26,
      height: 26,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rankBadgeText: {
      fontSize: 11.5,
      fontWeight: '800',
    },
    productRowTitle: {
      fontSize: 13.5,
      fontWeight: '700',
      color: isDark ? '#F8FAFC' : '#0F172A',
    },
    productRowSub: {
      fontSize: 11,
      color: isDark ? '#94A3B8' : '#64748B',
      marginTop: 1,
    },
    qtyChip: {
      backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: BorderRadius.pill,
    },
    qtyChipText: {
      fontSize: 11,
      fontWeight: '700',
      color: isDark ? '#CBD5E1' : '#334155',
    },
    productRowRevenue: {
      fontSize: 13.5,
      fontWeight: '800',
      color: isDark ? '#2DD4BF' : CustomerColors.teal700,
    },

    // ── Best sales day card ──
    bestDayCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      backgroundColor: isDark ? '#0F2529' : '#EFF9FA',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: isDark ? '#115E59' : '#BCE3E7',
      padding: 16,
      marginBottom: 14,
      ...cardShadow,
    },
    bestDayIconWrap: {
      width: 46,
      height: 46,
      borderRadius: 14,
      backgroundColor: isDark ? 'rgba(45, 212, 191, 0.16)' : '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
    },
    bestDayTitle: {
      fontSize: 11,
      fontWeight: '700',
      color: isDark ? '#5EEAD4' : CustomerColors.teal700,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    bestDayDate: {
      fontSize: 17,
      fontWeight: '800',
      color: isDark ? '#F8FAFC' : '#0F172A',
      marginTop: 2,
    },
    bestDaySub: {
      fontSize: 12.5,
      color: isDark ? '#CBD5E1' : '#475569',
      marginTop: 2,
      fontWeight: '500',
    },

    // ── Modals ──
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      justifyContent: 'flex-end',
    },
    modalSheet: {
      backgroundColor: isDark ? '#111827' : '#FFFFFF',
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      maxHeight: '70%',
      paddingBottom: Spacing.lg,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1E293B' : '#F1F5F9',
    },
    modalTitle: {
      fontSize: FontSizes.base,
      fontWeight: '800',
      color: isDark ? '#F8FAFC' : '#0F172A',
    },
    modalItem: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1E293B' : '#F8FAFC',
    },
    modalItemText: {
      fontSize: FontSizes.sm,
      color: isDark ? '#E2E8F0' : '#1E293B',
      fontWeight: '500',
    },
    modalItemTextActive: {
      color: isDark ? '#2DD4BF' : CustomerColors.teal700,
      fontWeight: '800',
    },
    modalEmpty: {
      textAlign: 'center',
      color: isDark ? '#94A3B8' : '#64748B',
      fontSize: FontSizes.sm,
      paddingVertical: Spacing.lg,
    },

    emptyCard: {
      backgroundColor: cardSurface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: isDark ? '#1E293B' : '#E6EFF1',
      padding: Spacing.lg,
      alignItems: 'center',
      ...cardShadow,
    },
    emptyText: {
      fontSize: FontSizes.sm,
      color: isDark ? '#94A3B8' : '#64748B',
      textAlign: 'center',
      paddingVertical: Spacing.xs,
    },
  });
};
