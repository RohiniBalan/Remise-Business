import React, { useState, useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  BarChart2,
  TrendingUp,
  Package,
  Layers,
  ShoppingBag,
  Tag,
  Settings as SettingsIcon,
  Bell,
  User as UserIcon,
  MoreHorizontal,
  ChevronDown,
  LogOut,
  Store as StoreIcon2,
  CheckCircle2,
  Globe,
} from 'lucide-react-native';
import LanguageSelectorModal from '../components/common/LanguageSelectorModal';
import { useTranslation, getCreditTranslations, getStoreReviewsTranslations, getSupplierTranslations } from '../i18n';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RemiseLoading from '../components/common/RemiseLoading';
import BusinessBottomTabBar, { BusinessStaticTabBar, BusinessTabBarItem } from '../components/navigation/BusinessBottomTabBar';
import BusinessHeaderBrand from '../components/navigation/BusinessHeaderBrand';
import { BusinessBackgroundLayout } from '../components/navigation/BusinessAmbientBackground';
import { Store } from 'lucide-react-native';
import {
  StoreDashboardProvider,
  useStoreDashboard,
} from '../context/StoreDashboardContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { resolveImageUrl } from '../utils/imageUrl';
import StoreOverviewScreen from '../screens/store/StoreOverviewScreen';
import StoreAnalyticsScreen from '../screens/store/StoreAnalyticsScreen';
import StoreProductsScreen from '../screens/store/StoreProductsScreen';
import StoreProductFormScreen from '../screens/store/StoreProductFormScreen';
import StoreManageBrandsScreen from '../screens/store/StoreManageBrandsScreen';
import StoreBulkProductScanScreen, {
  BulkProductRow,
} from '../screens/store/StoreBulkProductScanScreen';
import StoreCategoriesScreen from '../screens/store/StoreCategoriesScreen';
import StoreOrdersScreen from '../screens/store/StoreOrdersScreen';
import StoreOffersScreen from '../screens/store/StoreOffersScreen';
import StoreSettingsScreen from '../screens/store/StoreSettingsScreen';
import StoreMoreScreen from '../screens/store/StoreMoreScreen';
import StoreDeliveriesScreen from '../screens/store/StoreDeliveriesScreen';
import StoreOrderTrackingScreen from '../screens/store/StoreOrderTrackingScreen';
import StoreReviewsScreen from '../screens/store/StoreReviewsScreen';
import NewOfferScreen from '../screens/store/NewOfferScreen';
import StoreCreditScreen from '../screens/store/StoreCreditScreen';

import CartScreen from '../screens/customer/CartScreen';
import CheckoutScreen from '../screens/customer/CheckoutScreen';
import ProductDetailScreen from '../screens/customer/ProductDetailScreen';
import PhonePeWebViewScreen from '../screens/customer/PhonePeWebViewScreen';
import RazorpayWebViewScreen from '../screens/customer/RazorpayWebViewScreen';
import PaymentStatusScreen from '../screens/customer/PaymentStatusScreen';
import { CustomerColors } from '../styles/theme';
import StoreRegisterScreen from '../screens/customer/StoreRegisterScreen';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';
import SettingsScreen from '../screens/customer/SettingsScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';
import NotificationScreen from '../screens/customer/NotificationsScreen';
import OrdersScreen from '../screens/customer/OrdersScreen';
import OrderDetailScreen from '../screens/customer/OrderDetailScreen';
import OrderTrackingScreen from '../screens/customer/OrderTrackingScreen';
import MyOffersScreen from '../screens/customer/MyOffersScreen';
import WishlistScreen from '../screens/customer/WishlistScreen';
import StoreCustomersScreen from '../screens/store/StoreCustomersScreen';
import StoreSuppliersScreen from '../screens/store/StoreSuppliersScreen';
import StoreSupplierBrandsScreen from '../screens/store/StoreSupplierBrandsScreen';
import StoreSupplierCompareScreen from '../screens/store/StoreSupplierCompareScreen';
import StoreSupplierCartScreen from '../screens/store/StoreSupplierCartScreen';
import { SupplierCartProvider } from '../context/SupplierCartContext';
import { Truck, Users } from 'lucide-react-native';

export type StoreOwnerTabParamList = {
  Overview: undefined;
  Analytics: undefined;
  Products: undefined;
  StoreOwnerOrders: undefined;
  Offers: undefined;
  More: undefined;
};

export type StoreOwnerStackParamList = {
  StoreOwnerTabs: undefined;
  StoreDeliveries: undefined;
  StoreOrderTracking: { orderId: string };
  StoreOwnerCategories: undefined;
  Suppliers: { initialView?: 'browse' | 'orders' } | undefined;
  StoreOwnerCustomers: undefined;
  StoreCredit: undefined;
  StoreSettings: undefined;
  StoreReviews: undefined;
  NewOffer: { offer?: any; targetCustomerId?: string; targetCustomerName?: string } | undefined;

  ProductForm: {
    product?: any;
    scanned?: any;
    initialTitle?: string;
    initialCategory?: string;
  };
  ManageBrands: {
    typeKey: string;
    title: string;
    category: string;
    items: any[];
    brandCount: number;
    totalStock: number;
  };
  BulkProductScan: { scanned: BulkProductRow[] };
  Cart: undefined;
  Checkout: undefined;
  PhonePeWebView: { payUrl: string };
  RazorpayWebView: { options: any; orderId: string };
  PaymentStatus: { orderId: string; status?: string };
  Settings: undefined;
  Profile: undefined;
  Notifications: undefined;
  Orders: undefined;
  OrderDetail: { orderId: string };
  OrderTracking: { orderId: string };
  MyOffers: undefined;
  Wishlist: undefined;
  SupplierBrands: { titleGroup: any };
  SupplierCompare: { group: any };
  SupplierCart: undefined;
  StoreRegister: undefined;
  ProductDetail: { productId: string };
};

const Tab = createBottomTabNavigator<StoreOwnerTabParamList>();
const Stack = createNativeStackNavigator<StoreOwnerStackParamList>();

function StoreHeaderTitle(_props: { children?: string }) {
  return <BusinessHeaderBrand />;
}

function useOwnerIdentity() {
  const { user } = useAuth();
  const { store } = useStoreDashboard();
  const { t } = useTranslation();
  const defaultName = t('common.roleStoreOwner') || 'Store Owner';
  const name = user?.fullname || user?.name || store?.name || defaultName;
  const email = user?.email || '';
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w: string) => w[0]?.toUpperCase())
      .join('') || 'S';
  const storeLogoUri = resolveImageUrl(store?.logo);
  const rawUserAvatar = user?.avatar || (user?.profileData as any)?.avatar;
  const userAvatarUri = /^(https?:|data:image)/i.test(rawUserAvatar || '')
    ? rawUserAvatar
    : undefined;
  const avatarUri = storeLogoUri || userAvatarUri;
  return { name, email, initials, isVerified: !!store?.isVerified, avatarUri };
}

function StoreProfileMenu() {
  const navigation = useNavigation<any>();
  const [open, setOpen] = useState(false);
  const { name, email, initials, isVerified, avatarUri } = useOwnerIdentity();
  const { logout } = useAuth();
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const close = () => setOpen(false);
  const go = (route: string, params?: object) => {
    close();
    navigation.navigate(route, params);
  };

  const handleSignOut = async () => {
    close();
    try {
      await logout();
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  return (
    <>
      <TouchableOpacity
        style={styles.avatarBtn}
        onPress={() => setOpen(true)}
        activeOpacity={0.7}
      >
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
        ) : (
          <Text style={styles.avatarBtnText}>{initials}</Text>
        )}
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <Pressable style={styles.menuBackdrop} onPress={close}>
          <Pressable style={styles.menuCard} onPress={() => {}}>
            <View style={styles.menuHeader}>
              <View style={styles.menuAvatar}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
                ) : (
                  <Text style={styles.menuAvatarText}>{initials}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <View
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
                >
                  <Text style={styles.menuName} numberOfLines={1}>
                    {name}
                  </Text>
                  {isVerified && (
                    <CheckCircle2 size={13} color={CustomerColors.success} />
                  )}
                </View>
                {!!email && (
                  <Text style={styles.menuEmail} numberOfLines={1}>
                    {email}
                  </Text>
                )}
                <Text style={styles.menuRole}>
                  {(t('common.roleStoreOwner') || 'Store Owner').toUpperCase()}
                </Text>
              </View>
            </View>

            <View style={styles.menuDivider} />

            <MenuItem
              icon={UserIcon}
              label={t('common.myProfile') || 'My Profile'}
              onPress={() => go('Profile')}
              isDark={isDark}
            />
            <MenuItem
              icon={ShoppingBag}
              label={t('common.myOrders') || 'My Orders'}
              onPress={() => go('Orders')}
              isDark={isDark}
            />
            <MenuItem
              icon={Tag}
              label={t('offers.myOffers') || 'My Offers'}
              onPress={() => go('MyOffers')}
              isDark={isDark}
            />
            <MenuItem
              icon={StoreIcon2}
              label={t('store.myStore') || 'My Store'}
              onPress={() => go('StoreOwnerTabs')}
              isDark={isDark}
            />
            <MenuItem
              icon={SettingsIcon}
              label={t('settings.settingsTitle') || 'Settings'}
              onPress={() => go('StoreSettings')}
              isDark={isDark}
            />

            <View style={styles.menuDivider} />

            <MenuItem
              icon={LogOut}
              label={t('common.signOut') || 'Sign Out'}
              danger
              onPress={handleSignOut}
              isDark={isDark}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onPress,
  danger,
  isDark,
}: {
  icon: any;
  label: string;
  onPress: () => void;
  danger?: boolean;
  isDark?: boolean;
}) {
  const styles = useMemo(() => getStyles(!!isDark), [isDark]);
  return (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <Icon
        size={16}
        color={danger ? '#EF4444' : isDark ? '#9CA3AF' : CustomerColors.textSecondary}
      />
      <Text style={[styles.menuItemText, danger && { color: '#EF4444' }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function StoreHeaderRight() {
  const navigation = useNavigation<any>();
  const { unreadCount } = useUnreadNotifications();
  const { isDark } = useTheme();
  const [langModalVisible, setLangModalVisible] = useState(false);
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  return (
    <View style={styles.headerIconRow}>
      <TouchableOpacity
        style={styles.headerIconBtn}
        onPress={() => setLangModalVisible(true)}
      >
        <Globe size={18} color={isDark ? '#2DD4BF' : CustomerColors.primary} />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.headerIconBtn}
        onPress={() => navigation.navigate('Notifications')}
      >
        <Bell size={18} color={isDark ? '#2DD4BF' : CustomerColors.primary} />
        {unreadCount > 0 && (
          <View style={styles.headerIconBadge}>
            <Text style={styles.headerIconBadgeText}>{unreadCount}</Text>
          </View>
        )}
      </TouchableOpacity>
      <StoreProfileMenu />
      <LanguageSelectorModal
        visible={langModalVisible}
        onClose={() => setLangModalVisible(false)}
        isDark={isDark}
      />
    </View>
  );
}

function StoreOwnerTabs({ onActiveTabChange }: { onActiveTabChange?: (name: keyof StoreOwnerTabParamList) => void }) {
  const { isDark } = useTheme();
  const { newOrderCount } = useStoreDashboard();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const rawAnalyticsLabel = t('admin.analytics') || 'Analytics';
  const analyticsLabel = rawAnalyticsLabel.charAt(0).toUpperCase() + rawAnalyticsLabel.slice(1);
  return (
    <BusinessBackgroundLayout isDark={isDark}>
    <Tab.Navigator
      tabBar={props => <BusinessBottomTabBar {...props} />}
      screenListeners={{
        state: e => {
          const st = (e.data as any)?.state;
          const activeRouteName = st?.routes?.[st?.index]?.name as keyof StoreOwnerTabParamList | undefined;
          if (activeRouteName && onActiveTabChange) onActiveTabChange(activeRouteName);
        },
      }}
      screenOptions={{
        sceneStyle: { backgroundColor: 'transparent' },
        headerShown: true,
        headerStyle: {
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          borderBottomWidth: 1,
          borderBottomColor: isDark ? '#1F2937' : '#EAEAEA',
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTitle: props => <StoreHeaderTitle {...props} />,
        headerRight: () => <StoreHeaderRight />,
        tabBarActiveTintColor: isDark ? '#2DD4BF' : CustomerColors.teal700,
        tabBarInactiveTintColor: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
        tabBarStyle: {
          height: 62 + insets.bottom,
          paddingTop: 6,
          paddingBottom: 8 + insets.bottom,
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: isDark ? '#1F2937' : '#EAEAEA',
        },
        tabBarItemStyle: { paddingVertical: 2 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        tabBarIconStyle: { marginTop: 2 },
      }}
    >
      <Tab.Screen
        name="Overview"
        component={StoreOverviewScreen}
        options={{
          title: t('store.overview'),
          tabBarLabel: t('store.overview'),
          tabBarIcon: ({ color, size }) => (
            <BarChart2 color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={StoreAnalyticsScreen}
        options={{
          title: analyticsLabel,
          tabBarLabel: analyticsLabel,
          tabBarIcon: ({ color, size }) => (
            <TrendingUp color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Products"
        component={StoreProductsScreen}
        options={{
          title: t('store.productsTab'),
          tabBarLabel: t('store.productsTab'),
          tabBarIcon: ({ color, size }) => (
            <Package color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="StoreOwnerOrders"
        component={StoreOrdersScreen}
        options={{
          title: t('store.ordersTab'),
          tabBarLabel: t('store.ordersTab'),
          tabBarBadge: newOrderCount > 0 ? newOrderCount : undefined,
          tabBarBadgeStyle: { backgroundColor: '#FF0000' },
          tabBarIcon: ({ color, size }) => (
            <ShoppingBag color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Offers"
        component={StoreOffersScreen}
        options={{
          title: t('store.offersTab'),
          tabBarLabel: t('store.offersTab'),
          tabBarIcon: ({ color, size }) => <Tag color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="More"
        component={StoreMoreScreen}
        options={{
          title: t('common.more'),
          tabBarLabel: t('common.more'),
          tabBarIcon: ({ color, size }) => (
            <MoreHorizontal color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
    </BusinessBackgroundLayout>
  );
}

function DashboardGate({ children }: { children: React.ReactNode }) {
  const { loading, noStore } = useStoreDashboard();
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  if (loading) {
    return (
      <RemiseLoading
        fullscreen
        message={t('store.loadingDashboard') || 'Loading Store Dashboard...'}
        subMessage={t('store.fetchingInventory') || 'Fetching store inventory & orders'}
      />
    );
  }

  if (noStore) {
    return (
      <View style={styles.center}>
        <Store size={40} color={isDark ? '#2DD4BF' : CustomerColors.teal600} />
        <Text style={styles.noStoreTitle}>{t('store.noStoreFound') || 'No store found'}</Text>
        <Text style={styles.noStoreSubtitle}>
          {t('store.notRegisteredDesc') || "You haven't registered a store yet."}
        </Text>
        <TouchableOpacity
          style={styles.registerBtn}
          onPress={() => navigation.navigate('StoreRegister')}
        >
          <Text style={styles.registerBtnText}>{t('store.registerStore') || 'Register Store'}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <>{children}</>;
}

function StoreOwnerStackBar({
  activeTab,
  navigation,
}: {
  activeTab: keyof StoreOwnerTabParamList;
  navigation: any;
}) {
  const { newOrderCount } = useStoreDashboard();
  const { t } = useTranslation();
  const rawAnalyticsLabel = t('admin.analytics') || 'Analytics';
  const analyticsLabel = rawAnalyticsLabel.charAt(0).toUpperCase() + rawAnalyticsLabel.slice(1);

  const items: BusinessTabBarItem[] = [
    {
      key: 'Overview',
      label: t('store.overview'),
      isFocused: activeTab === 'Overview',
      onPress: () => navigation.navigate('StoreOwnerTabs', { screen: 'Overview' }),
      renderIcon: ({ color, size }) => <BarChart2 color={color} size={size} />,
    },
    {
      key: 'Analytics',
      label: analyticsLabel,
      isFocused: activeTab === 'Analytics',
      onPress: () => navigation.navigate('StoreOwnerTabs', { screen: 'Analytics' }),
      renderIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
    },
    {
      key: 'Products',
      label: t('store.productsTab'),
      isFocused: activeTab === 'Products',
      onPress: () => navigation.navigate('StoreOwnerTabs', { screen: 'Products' }),
      renderIcon: ({ color, size }) => <Package color={color} size={size} />,
    },
    {
      key: 'StoreOwnerOrders',
      label: t('store.ordersTab'),
      isFocused: activeTab === 'StoreOwnerOrders',
      badge: newOrderCount > 0 ? newOrderCount : undefined,
      onPress: () => navigation.navigate('StoreOwnerTabs', { screen: 'StoreOwnerOrders' }),
      renderIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
    },
    {
      key: 'Offers',
      label: t('store.offersTab'),
      isFocused: activeTab === 'Offers',
      onPress: () => navigation.navigate('StoreOwnerTabs', { screen: 'Offers' }),
      renderIcon: ({ color, size }) => <Tag color={color} size={size} />,
    },
    {
      key: 'More',
      label: t('common.more'),
      isFocused: activeTab === 'More',
      onPress: () => navigation.navigate('StoreOwnerTabs', { screen: 'More' }),
      renderIcon: ({ color, size }) => <MoreHorizontal color={color} size={size} />,
    },
  ];

  return <BusinessStaticTabBar items={items} />;
}

export default function StoreOwnerNavigator() {
  const { isDark } = useTheme();
  const { t, language } = useTranslation();
  const cr = useMemo(() => getCreditTranslations(language), [language]);
  const srt = useMemo(() => getStoreReviewsTranslations(language), [language]);
  const supT = useMemo(() => getSupplierTranslations(language), [language]);
  const [activeTab, setActiveTab] = useState<keyof StoreOwnerTabParamList>('Overview');

  const stackHeaderOptions = {
    headerShown: true,
    headerBackVisible: false,
    headerLeft: () => null,
    headerTitle: () => <BusinessHeaderBrand />,
    headerRight: () => <StoreHeaderRight />,
    headerStyle: {
      backgroundColor: isDark ? '#111827' : '#FFFFFF',
    },
    headerTintColor: isDark ? '#F9FAFB' : CustomerColors.black,
    headerTitleStyle: {
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      fontWeight: '700' as const,
    },
  };

  const moreTabRoutes = new Set([
    'Profile',
    'Settings',
    'StoreSettings',
    'MyOffers',
    'Orders',
  ]);

  const noBgRoutes = new Set([
    'StoreOwnerTabs',
    'SupplierBrands',
    'SupplierCompare',
    'PhonePeWebView',
    'RazorpayWebView',
  ]);

  return (
    <StoreDashboardProvider>
      <SupplierCartProvider>
        <DashboardGate>
          <Stack.Navigator
            screenLayout={({ children, route, navigation }) =>
              noBgRoutes.has(route.name) ? (
                children
              ) : (
                <BusinessBackgroundLayout
                  isDark={route.name === 'StoreRegister' ? false : isDark}
                >
                  <View style={{ flex: 1 }}>{children}</View>
                  <StoreOwnerStackBar
                    activeTab={moreTabRoutes.has(route.name) ? 'More' : activeTab}
                    navigation={navigation}
                  />
                </BusinessBackgroundLayout>
              )
            }
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'transparent' },
            }}
          >
            <Stack.Screen name="StoreOwnerTabs">
              {() => <StoreOwnerTabs onActiveTabChange={setActiveTab} />}
            </Stack.Screen>
            <Stack.Screen
              name="StoreDeliveries"
              component={StoreDeliveriesScreen}
              options={{ ...stackHeaderOptions, title: t('store.deliveriesTab') || 'Deliveries Log' }}
            />
            <Stack.Screen
              name="StoreOrderTracking"
              component={StoreOrderTrackingScreen}
              options={{ ...stackHeaderOptions }}
            />
            <Stack.Screen
              name="StoreOwnerCategories"
              component={StoreCategoriesScreen}
              options={{ ...stackHeaderOptions, title: t('store.categoriesTab') || 'Categories' }}
            />
            <Stack.Screen
              name="Suppliers"
              component={StoreSuppliersScreen}
              options={{ ...stackHeaderOptions, title: t('store.orderStock') || 'Order Stock' }}
            />
            <Stack.Screen
              name="SupplierBrands"
              component={StoreSupplierBrandsScreen}
              options={{
                headerShown: false,
                presentation: 'transparentModal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="SupplierCompare"
              component={StoreSupplierCompareScreen}
              options={{
                headerShown: false,
                presentation: 'transparentModal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="SupplierCart"
              component={StoreSupplierCartScreen}
              options={{ ...stackHeaderOptions, title: supT.supplierCartTitle || 'Supplier Cart' }}
            />
            <Stack.Screen
              name="StoreOwnerCustomers"
              component={StoreCustomersScreen}
              options={{ ...stackHeaderOptions, title: t('store.customers') || 'Customers' }}
            />
            <Stack.Screen
              name="StoreCredit"
              component={StoreCreditScreen}
              options={{ ...stackHeaderOptions, title: cr.storeCreditTitle }}
            />
            <Stack.Screen
              name="StoreSettings"
              component={StoreSettingsScreen}
              options={{ ...stackHeaderOptions, title: t('settings.settingsTitle') || 'Settings' }}
            />
            <Stack.Screen
              name="StoreReviews"
              component={StoreReviewsScreen}
              options={{ ...stackHeaderOptions, title: srt.reviewsAndRatings || 'Store Reviews & Ratings' }}
            />
            <Stack.Screen
              name="NewOffer"
              component={NewOfferScreen}
              options={{ ...stackHeaderOptions, title: t('offers.newOffer') || 'New Offer' }}
            />
            <Stack.Screen
              name="ProductForm"
              component={StoreProductFormScreen}
              options={{ ...stackHeaderOptions, title: t('products.product') || 'Product' }}
            />
            <Stack.Screen
              name="BulkProductScan"
              component={StoreBulkProductScanScreen}
              options={{ ...stackHeaderOptions, title: t('store.scanGroceryList') || 'Scan Grocery List' }}
            />
            <Stack.Screen
              name="ManageBrands"
              component={StoreManageBrandsScreen}
              options={{ ...stackHeaderOptions, title: t('store.manageBrands') || 'Manage Brands' }}
            />
            <Stack.Screen
              name="Cart"
              component={CartScreen}
              options={{ ...stackHeaderOptions, title: t('cart.cartTitle') || 'Your Cart' }}
            />
            <Stack.Screen
              name="Checkout"
              component={CheckoutScreen}
              options={{ ...stackHeaderOptions }}
            />
            <Stack.Screen
              name="PhonePeWebView"
              component={PhonePeWebViewScreen}
              options={{ ...stackHeaderOptions, title: 'PhonePe' }}
            />
            <Stack.Screen
              name="RazorpayWebView"
              component={RazorpayWebViewScreen}
              options={{
                headerShown: true,
                title: 'Razorpay Checkout',
                headerStyle: { backgroundColor: '#0a0a0a' },
                headerTintColor: '#D4AF37',
              }}
            />
            <Stack.Screen
              name="PaymentStatus"
              component={PaymentStatusScreen}
              options={{ ...stackHeaderOptions }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ ...stackHeaderOptions, title: t('settings.settingsTitle') || 'Settings' }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ ...stackHeaderOptions, title: t('common.myProfile') || 'Profile' }}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationScreen}
              options={{ ...stackHeaderOptions, title: t('notifications.notificationsTitle') || 'Notifications' }}
            />
            <Stack.Screen
              name="Orders"
              component={OrdersScreen}
              options={{ ...stackHeaderOptions, title: t('common.myOrders') || 'My Orders' }}
            />
            <Stack.Screen
              name="OrderDetail"
              component={OrderDetailScreen}
              options={{ ...stackHeaderOptions }}
            />
            <Stack.Screen
              name="OrderTracking"
              component={OrderTrackingScreen}
              options={{ ...stackHeaderOptions }}
            />
            <Stack.Screen
              name="MyOffers"
              component={MyOffersScreen}
              options={{ ...stackHeaderOptions, title: t('offers.myOffers') || 'My Offers' }}
            />
            <Stack.Screen
              name="Wishlist"
              component={WishlistScreen}
              options={{ ...stackHeaderOptions, title: t('common.myWishlist') || 'My Wishlist' }}
            />
            <Stack.Screen
              name="StoreRegister"
              component={StoreRegisterScreen}
              options={{
                ...stackHeaderOptions,
                title: t('auth.registerStoreTitle') || 'Register Your Store',
                headerStyle: {
                  backgroundColor: '#FFFFFF',
                },
              }}
            />
            <Stack.Screen
              name="ProductDetail"
              component={ProductDetailScreen}
              options={{ ...stackHeaderOptions }}
            />
          </Stack.Navigator>
        </DashboardGate>
      </SupplierCartProvider>
    </StoreDashboardProvider>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? '#0a0f1d' : CustomerColors.bg,
      padding: 32,
      gap: 8,
    },
    noStoreTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      textAlign: 'center',
      marginTop: 8,
    },
    noStoreSubtitle: {
      fontSize: 13,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      textAlign: 'center',
    },
    registerBtn: {
      marginTop: 20,
      backgroundColor: CustomerColors.teal600,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 10,
    },
    registerBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    headerTitleWrap: { alignItems: 'center' },
    headerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    headerStoreName: {
      fontSize: 15,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      maxWidth: 220,
    },
    headerTabTitle: {
      fontSize: 11,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      marginTop: 1,
    },
    headerIconRow: {
      flexDirection: 'row',
      gap: 2,
      marginRight: 8,
      alignItems: 'center',
    },
    headerIconBtn: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'visible',
    },
    headerIconBadge: {
      position: 'absolute',
      top: 1,
      right: 1,
      backgroundColor: CustomerColors.primary,
      borderRadius: 8,
      minWidth: 16,
      height: 16,
      borderWidth: 1.5,
      borderColor: isDark ? '#111827' : '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 3,
    },
    headerIconBadgeText: {
      color: '#fff',
      fontSize: 9,
      lineHeight: 11,
      fontWeight: '800',
      includeFontPadding: false,
      textAlign: 'center',
    },

    // Avatar trigger button. The photo fills this box edge-to-edge (unlike the
    // Globe/Bell glyphs, which sit inset within theirs), so it needs its own
    // left margin to visually match the spacing between those two icons.
    avatarBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      marginLeft: 10,
      backgroundColor: CustomerColors.teal700,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatarImg: { width: '100%', height: '100%', resizeMode: 'cover' },
    avatarBtnText: { color: '#fff', fontSize: 12, fontWeight: '800' },

    // Dropdown card
    menuBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.4)',
      alignItems: 'flex-end',
    },
    menuCard: {
      marginTop: 56,
      marginRight: 12,
      width: 240,
      backgroundColor: isDark ? '#111827' : '#fff',
      borderRadius: 14,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : '#EEE',
      paddingVertical: 10,
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
    },
    menuHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      paddingBottom: 8,
    },
    menuAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: CustomerColors.teal700,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    menuAvatarText: { color: '#fff', fontSize: 14, fontWeight: '800' },
    menuName: {
      fontSize: 14,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      maxWidth: 140,
    },
    menuEmail: {
      fontSize: 11,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      marginTop: 1,
    },
    menuRole: {
      fontSize: 9,
      fontWeight: '800',
      color: isDark ? '#2DD4BF' : CustomerColors.teal700,
      marginTop: 2,
      letterSpacing: 0.5,
    },
    menuDivider: {
      height: 1,
      backgroundColor: isDark ? '#1F2937' : '#F0F0F0',
      marginVertical: 4,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    menuItemText: {
      fontSize: 13,
      fontWeight: '600',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
  });