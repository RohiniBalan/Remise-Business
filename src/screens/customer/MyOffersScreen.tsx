import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ShoppingBag, Tag, Clock, X } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { offersApi } from '../../api/offersApi';
import {
  CustomerColors,
  GoldColors,
  Spacing,
  FontSizes,
  BorderRadius,
  Shadows,
} from '../../styles/theme';
import { useTheme } from '../../context/ThemeContext';

import { GATEWAY_URL } from '../../api/endpoints';
import AuthRequiredModal from '../../components/common/AuthRequiredModal';
import { useTranslation, useLanguage, translateProductName } from '../../i18n';
import { resolveImageUrl } from '../../utils/imageUrl';

interface Offer {
  _id: string;
  title: string;
  description: string;
  image: string;
  storeName: string;
  storeId: string;
  category: string;
  originalPrice: number;
  offerPrice: number;
  discountPercent: number;
  validUntil: string;
  targetCustomerId?: string | null;
}

function hoursLeftLabel(validUntil: string) {
  const ms = new Date(validUntil).getTime() - Date.now();
  const hours = Math.max(0, Math.floor(ms / 3_600_000));
  if (hours < 1) return '< 1h left';
  if (hours < 24) return `${hours}h left`;
  return `${Math.floor(hours / 24)}d left`;
}

interface ClaimOfferModalProps {
  offer: Offer | null;
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function ClaimOfferModal({
  offer,
  visible,
  onClose,
  onSuccess,
}: ClaimOfferModalProps) {
  const { isDark } = useTheme();
  const { t, language } = useTranslation();
  const navigation = useNavigation<any>();
  const { user, token } = useAuth();
  const [form, setForm] = useState({
    customerName: user?.fullname || user?.name || '',
    customerPhone: user?.mobilenumber || '',
    customerEmail: user?.email || '',
    deliveryAddress: '',
    quantity: '1',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const cardBg = isDark ? '#111827' : '#ffffff';
  const borderColor = isDark ? '#1F2937' : '#e2e8f0';
  const textPri = isDark ? '#F9FAFB' : '#0f172a';
  const textSec = isDark ? '#9CA3AF' : '#64748b';
  const rowBg = isDark ? '#1f2937' : CustomerColors.bg;

  if (!offer) return null;
  const qty = parseInt(form.quantity || '1', 10);
  const total = (offer.offerPrice * qty).toFixed(0);

  const handleOrder = async () => {
    if (!token || !user) {
      setShowAuthModal(true);
      return;
    }
    if (!form.customerName || !form.customerPhone || !form.deliveryAddress) {
      setError('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await offersApi.placeOrder(offer._id, { ...form, quantity: qty });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Order failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalCard, { backgroundColor: cardBg }]}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: textPri }]}>{translateProductName(offer.title, language)}</Text>
              <Text style={[styles.modalStore, { color: textSec }]}>{offer.storeName}</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <X size={22} color={textSec} />
            </TouchableOpacity>
          </View>

          <View style={[styles.priceRow, { backgroundColor: rowBg }]}>
            <Text style={[styles.priceLabel, { color: textSec }]}>{t('products.price') || 'Price per unit'}</Text>
            <View
              style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}
            >
              <Text style={styles.priceValue}>₹{offer.offerPrice}</Text>
              {offer.originalPrice !== offer.offerPrice && (
                <Text style={[styles.priceStrike, { color: textSec }]}>₹{offer.originalPrice}</Text>
              )}
            </View>
          </View>

          <ScrollView style={{ maxHeight: 360 }}>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <FormField
              label={`${t('profile.fullNameLabel')} *`}
              value={form.customerName}
              onChangeText={v => set('customerName', v)}
              cardBg={cardBg}
              borderColor={borderColor}
              textPri={textPri}
              textSec={textSec}
            />
            <FormField
              label={`${t('profile.mobileNumberLabel')} *`}
              value={form.customerPhone}
              onChangeText={v => set('customerPhone', v)}
              keyboardType="phone-pad"
              cardBg={cardBg}
              borderColor={borderColor}
              textPri={textPri}
              textSec={textSec}
            />
            <FormField
              label={t('profile.emailLabel')}
              value={form.customerEmail}
              onChangeText={v => set('customerEmail', v)}
              keyboardType="email-address"
              cardBg={cardBg}
              borderColor={borderColor}
              textPri={textPri}
              textSec={textSec}
            />
            <FormField
              label={`${t('checkout.deliveryAddress')} *`}
              value={form.deliveryAddress}
              onChangeText={v => set('deliveryAddress', v)}
              multiline
              numberOfLines={2}
              cardBg={cardBg}
              borderColor={borderColor}
              textPri={textPri}
              textSec={textSec}
            />
            <FormField
              label={t('products.quantity')}
              value={form.quantity}
              onChangeText={v => set('quantity', v.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              cardBg={cardBg}
              borderColor={borderColor}
              textPri={textPri}
              textSec={textSec}
            />
            <Text style={[styles.totalText, { color: textSec }]}>
              {t('cart.totalAmount')}: <Text style={{ fontWeight: '800', color: textPri }}>₹{total}</Text>
            </Text>
          </ScrollView>

          <TouchableOpacity
            style={styles.orderBtn}
            onPress={handleOrder}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <ShoppingBag size={16} color="#fff" />
                <Text style={styles.orderBtnText}>{t('checkout.placeOrderBtn')}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <AuthRequiredModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title="Login to Place Offer Order"
        subtitle="Please sign in or register to place this offer order."
        onLogin={() => {
          onClose();
          navigation.navigate('LoginRegister');
        }}
      />
    </Modal>
  );
}

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: 'default' | 'phone-pad' | 'email-address' | 'number-pad';
  cardBg?: string;
  borderColor?: string;
  textPri?: string;
  textSec?: string;
}

function FormField({ label, cardBg, borderColor, textPri, textSec, ...rest }: FormFieldProps) {
  return (
    <View style={{ marginBottom: Spacing.sm }}>
      <Text style={[styles.fieldLabel, textSec ? { color: textSec } : undefined]}>{label}</Text>
      <TextInput
        {...rest}
        style={[
          styles.fieldInput,
          borderColor ? { borderColor, color: textPri } : undefined,
          rest.multiline && { height: 64, textAlignVertical: 'top' },
        ]}
        placeholderTextColor={textSec || CustomerColors.textSecondary}
      />
    </View>
  );
}

export default function MyOffersScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { token, user } = useAuth();
  const { t, language } = useTranslation();

  const role = (user?.role ? String(user.role) : '').toLowerCase().trim();
  const isBlockedRole =
    role === 'whole_saler' || role === 'wholesaler' || role === 'home_business';

  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const cardBg = isDark ? '#111827' : '#ffffff';
  const borderColor = isDark ? '#1F2937' : '#e2e8f0';
  const textPri = isDark ? '#F9FAFB' : '#0f172a';
  const textSec = isDark ? '#9CA3AF' : '#64748b';
  const bg = isDark ? '#0b0f19' : CustomerColors.bg;

  const load = useCallback(async () => {
    if (!token || isBlockedRole) {
      setLoading(false);
      return;
    }
    try {
      const res = await offersApi.getMyOffers(token);
      setOffers(res.data.data || []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, isBlockedRole]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  if (isBlockedRole) {
    return (
      <View style={[styles.container, styles.centerBox, { backgroundColor: 'transparent', padding: Spacing.xl }]}>
        <Text style={{ fontSize: 48, marginBottom: Spacing.md }}>🚫</Text>
        <Text style={[styles.emptyTitle, { color: textPri }]}>Access Restricted</Text>
        <Text style={[styles.emptySubtitle, { color: textSec, textAlign: 'center', marginTop: Spacing.xs, maxWidth: 300 }]}>
          The My Offers page is not available for {role === 'home_business' ? 'Home Business' : 'Wholesaler'} accounts.
        </Text>
        <TouchableOpacity
          style={[styles.orderNowBtn, { marginTop: Spacing.lg, paddingHorizontal: Spacing.xl, alignSelf: 'center' }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.orderNowText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: textPri }]}>🏷️ {t('offers.myOffers')}</Text>
        <Text style={[styles.headerSubtitle, { color: textSec }]}>
          {t('offers.dealsStoreSentPersonally')}
        </Text>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator color={CustomerColors.teal} size="large" />
        </View>
      ) : !token ? (
        <ScrollView
          contentContainerStyle={styles.centerBox}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <Text style={{ fontSize: 48, marginBottom: Spacing.md }}>🏷️</Text>
          <Text style={[styles.emptyTitle, { color: textPri }]}>{t('offers.signInForPrivateOffers')}</Text>
          <Text style={[styles.emptySubtitle, { color: textSec, maxWidth: 300, textAlign: 'center' }]}>
            {t('offers.signInForPrivateOffersDesc')}
          </Text>
          <TouchableOpacity
            style={[styles.orderNowBtn, { marginTop: Spacing.lg, paddingHorizontal: Spacing.xl, alignSelf: 'center' }]}
            onPress={() => navigation.navigate('LoginRegister')}
          >
            <Text style={styles.orderNowText}>{t('common.loginRegister') || 'Sign In / Register'}</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : offers.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.centerBox}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <Text style={{ fontSize: 48, marginBottom: Spacing.md }}>🏷️</Text>
          <Text style={[styles.emptyTitle, { color: textPri }]}>{t('offers.noPrivateOffersTitle')}</Text>
          <Text style={[styles.emptySubtitle, { color: textSec }]}>
            {t('offers.noPrivateOffersDesc')}
          </Text>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: Spacing.md }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View style={styles.grid}>
            {offers.map(offer => {
              const isPrivate = Boolean(offer.targetCustomerId);
              return (
              <View key={offer._id} style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.imageWrap}>
                  <Image
                    source={{
                      uri: resolveImageUrl(offer.image) || 'https://via.placeholder.com/300x200?text=Offer',
                    }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                  <View style={[styles.justForYouBadge, !isPrivate && styles.commonOfferBadge]}>
                    <Tag size={10} color="#fff" />
                    <Text style={styles.justForYouText}>
                      {isPrivate
                        ? (t('offers.privateOfferBadge') || 'Private Offer')
                        : (t('offers.commonOfferBadge') || 'Common Offer')}
                    </Text>
                  </View>
                  <View style={[styles.timeChip, { backgroundColor: isDark ? 'rgba(17,24,39,0.92)' : 'rgba(255,255,255,0.95)', borderColor: isDark ? '#374151' : '#E5E7EB' }]}>
                    <Clock size={11} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
                    <Text style={[styles.timeChipText, { color: textPri }]}>
                      {hoursLeftLabel(offer.validUntil)}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.infoRow}>
                    <View style={styles.infoLeft}>
                      <Text style={[styles.offerTitle, { color: textPri }]} numberOfLines={1}>
                        {translateProductName(offer.title, language)}
                      </Text>
                      <Text style={[styles.storeName, { color: textSec }]} numberOfLines={1}>
                        {offer.storeName}
                      </Text>
                      {!!offer.description && (
                        <Text style={[styles.offerDesc, { color: textSec }]} numberOfLines={2}>
                          {offer.description}
                        </Text>
                      )}
                    </View>

                    <View style={styles.infoRight}>
                      <View style={styles.priceGroup}>
                        {offer.originalPrice !== offer.offerPrice && (
                          <Text style={[styles.offerPriceStrike, { color: textSec }]}>
                            ₹{offer.originalPrice}
                          </Text>
                        )}
                        <Text style={[styles.offerPrice, { color: textPri }]}>₹{offer.offerPrice}</Text>
                      </View>
                      {offer.discountPercent > 0 && (
                        <Text style={[styles.discountText, { color: isDark ? '#4ADE80' : '#16A34A' }]}>
                          {t('common.offPercent', { percent: offer.discountPercent })?.replace('{{percent}}', String(offer.discountPercent)) || `${offer.discountPercent}% off`}
                        </Text>
                      )}
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.orderNowBtn}
                    activeOpacity={0.85}
                    onPress={() => {
                      setSelectedOffer(offer);
                      setOrderSuccess(false);
                    }}
                  >
                    <ShoppingBag size={15} color="#fff" />
                    <Text style={styles.orderNowText}>{t('offers.orderNowBtn')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
              );
            })}
          </View>
        </ScrollView>
      )}

      <ClaimOfferModal
        offer={selectedOffer}
        visible={!!selectedOffer && !orderSuccess}
        onClose={() => setSelectedOffer(null)}
        onSuccess={() => setOrderSuccess(true)}
      />

      <Modal visible={orderSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.successCard, { backgroundColor: cardBg, borderColor }]}>
            <Text style={{ fontSize: 48, marginBottom: Spacing.md }}>🎉</Text>
            <Text style={styles.successTitle}>{t('orders.statusPlaced')}!</Text>
            <Text style={[styles.successSubtitle, { color: textSec }]}>
              The store will confirm your order shortly.
            </Text>
            <TouchableOpacity
              style={[styles.successBtn, { backgroundColor: isDark ? '#1f2937' : CustomerColors.bg, borderColor }]}
              onPress={() => {
                setSelectedOffer(null);
                setOrderSuccess(false);
              }}
            >
              <Text style={[styles.successBtnText, { color: textPri }]}>{t('common.back')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  header: { padding: Spacing.lg, paddingTop: Spacing.xl },
  headerTitle: {
    fontSize: FontSizes.xl,
    fontWeight: '800',
    color: CustomerColors.black,
  },
  headerSubtitle: {
    fontSize: FontSizes.sm,
    color: CustomerColors.textSecondary,
    marginTop: 2,
  },
  centerBox: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  emptyTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: CustomerColors.black,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: FontSizes.sm,
    color: CustomerColors.textSecondary,
    textAlign: 'center',
  },

  grid: {
    gap: Spacing.md,
  },
  card: {
    width: '100%',
    backgroundColor: CustomerColors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: CustomerColors.border,
    padding: 12,
    ...Shadows.card,
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 16 / 10,
    backgroundColor: CustomerColors.bg,
    borderRadius: 16,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  justForYouBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15,23,42,0.68)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  justForYouText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  commonOfferBadge: { backgroundColor: 'rgba(37,99,235,0.78)' },
  timeChip: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  timeChipText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  cardBody: {
    paddingTop: 12,
    paddingHorizontal: 2,
    paddingBottom: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoLeft: {
    flex: 1,
    minWidth: 0,
  },
  infoRight: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  offerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: CustomerColors.black,
    letterSpacing: -0.2,
  },
  storeName: {
    fontSize: 13,
    fontWeight: '600',
    color: CustomerColors.textSecondary,
    marginTop: 2,
  },
  offerDesc: {
    fontSize: 12,
    color: CustomerColors.textSecondary,
    marginTop: 3,
    lineHeight: 16,
  },
  priceGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  offerPrice: {
    fontSize: 19,
    fontWeight: '800',
    color: CustomerColors.black,
  },
  offerPriceStrike: {
    fontSize: 12,
    color: CustomerColors.textSecondary,
    textDecorationLine: 'line-through',
    fontWeight: '500',
  },
  discountText: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 2,
  },
  orderNowBtn: {
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CustomerColors.teal600,
    paddingVertical: 13,
    borderRadius: BorderRadius.pill,
    marginTop: 14,
  },
  orderNowText: { color: '#fff', fontWeight: '800', fontSize: 14 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: CustomerColors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: FontSizes.md,
    fontWeight: '800',
    color: CustomerColors.black,
  },
  modalStore: {
    fontSize: FontSizes.xs,
    color: CustomerColors.textSecondary,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: CustomerColors.bg,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  priceLabel: { fontSize: FontSizes.sm, color: CustomerColors.textSecondary },
  priceValue: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: CustomerColors.teal700,
  },
  priceStrike: {
    fontSize: FontSizes.sm,
    color: CustomerColors.textSecondary,
    textDecorationLine: 'line-through',
  },
  errorText: {
    color: CustomerColors.danger,
    fontSize: FontSizes.sm,
    marginBottom: Spacing.sm,
  },
  fieldLabel: {
    fontSize: FontSizes.xs,
    fontWeight: '700',
    color: CustomerColors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: CustomerColors.steelBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSizes.sm,
    color: CustomerColors.black,
  },
  totalText: {
    fontSize: FontSizes.sm,
    color: CustomerColors.textSecondary,
    marginTop: Spacing.xs,
  },
  orderBtn: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CustomerColors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
  },
  orderBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSizes.base },

  successCard: {
    backgroundColor: CustomerColors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginHorizontal: Spacing.xl,
    alignItems: 'center',
    alignSelf: 'center',
  },
  successTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: CustomerColors.teal700,
    marginBottom: 4,
  },
  successSubtitle: {
    fontSize: FontSizes.sm,
    color: CustomerColors.textSecondary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  successBtn: {
    backgroundColor: CustomerColors.bg,
    borderWidth: 1,
    borderColor: CustomerColors.steelBorder,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.md,
  },
  successBtnText: {
    color: CustomerColors.black,
    fontWeight: '700',
    fontSize: FontSizes.sm,
  },
});