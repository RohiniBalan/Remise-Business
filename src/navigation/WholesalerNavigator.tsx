import React, { useState, useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  BarChart2,
  Package,
  ShoppingBag,
  Settings as SettingsIcon,
  Bell,
  User as UserIcon,
  Truck,
  Store,
  LogOut,
  CheckCircle,
  AlertCircle,
  Layers,
  Tag,
  Users,
  Globe,
  TrendingUp,
} from 'lucide-react-native';
import LanguageSelectorModal from '../components/common/LanguageSelectorModal';
import { useTranslation } from '../i18n';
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
import RemiseLoading from '../components/common/RemiseLoading';
import NoBusinessProfileView from '../components/common/NoBusinessProfileView';
import { resolveImageUrl } from '../utils/imageUrl';
import { BusinessTabBarItem } from '../components/navigation/BusinessBottomTabBar';
import MerchantBottomTabBar, { MerchantStackTabBar } from '../components/navigation/MerchantTabBar';

// Categories, Customers and Settings are collapsed into the bar's "More"
// sheet for Wholesaler/Home Business — there are too many tab destinations
// (8) to show one icon each without the row getting cramped and the labels
// unreadably small. Every item keeps its own route; this only changes which
// ones get a dedicated bar icon vs. live in the "More" sheet.
const MERCHANT_OVERFLOW_KEYS = ['WholesalerCategories', 'WholesalerCustomers', 'WholesalerSettings'];
import BusinessHeaderBrand from '../components/navigation/BusinessHeaderBrand';
import { BusinessBackgroundLayout } from '../components/navigation/BusinessAmbientBackground';
import {
  SellerDashboardProvider,
  useSellerDashboard,
} from '../context/SellerDashboardContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import MerchantOverviewScreen from '../screens/seller/MerchantOverviewScreen';
import MerchantAnalyticsScreen from '../screens/seller/MerchantAnalyticsScreen';
import MerchantCategoriesScreen from '../screens/seller/MerchantCategoriesScreen';
import MerchantProductsScreen from '../screens/seller/MerchantProductsScreen';
import StoreOffersScreen from '../screens/store/StoreOffersScreen';
import StoreCustomersScreen from '../screens/store/StoreCustomersScreen';
import NewOfferScreen from '../screens/store/NewOfferScreen';
import SellerManageBrandsScreen from '../screens/seller/SellerManageBrandsScreen';
import SellerProductFormScreen from '../screens/seller/SellerProductFormScreen';
import SellerScanUploadScreen from '../screens/seller/SellerScanUploadScreen';
import SellerBulkScanUploadScreen from '../screens/seller/SellerBulkScanUploadScreen';
import SellerOrdersScreen from '../screens/seller/SellerOrdersScreen';
import SellerSettingsScreen from '../screens/seller/SellerSettingsScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';
import NotificationScreen from '../screens/customer/NotificationsScreen';
import AccountSettingsScreen from '../screens/customer/SettingsScreen';
import ProductDetailScreen from '../screens/customer/ProductDetailScreen';
import OrdersScreen from '../screens/customer/OrdersScreen';
import WishlistScreen from '../screens/customer/WishlistScreen';
import OrderDetailScreen from '../screens/customer/OrderDetailScreen';
import OrderTrackingScreen from '../screens/customer/OrderTrackingScreen';
import StoreDeliveriesScreen from '../screens/store/StoreDeliveriesScreen';
import StoreOrderTrackingScreen from '../screens/store/StoreOrderTrackingScreen';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';
import { CustomerColors, Spacing, FontSizes, BorderRadius } from '../styles/theme';

export type WholesalerTabParamList = {
  WholesalerOverview: undefined;
  WholesalerAnalytics: undefined;
  WholesalerCategories: undefined;
  WholesalerProducts: undefined;
  WholesalerOffers: undefined;
  WholesalerCustomers: undefined;
  WholesalerOrders: undefined;
  WholesalerSettings: undefined;
};

export type WholesalerStackParamList = {
  WholesalerTabs: undefined;
  WholesalerOffers: undefined;
  WholesalerCustomers: undefined;
  NewOffer: { offer?: any; targetCustomerId?: string; targetCustomerName?: string } | undefined;
  SellerCategories: undefined;
  SellerProductForm: {
    product?: any;
    initialTitle?: string;
    initialCategory?: string;
  };
  SellerManageBrands: {
    typeKey: string;
    title: string;
    category: string;
    items: any[];
    brandCount: number;
    totalStock: number;
  };
  SellerScanUpload: undefined;
  SellerBulkScanUpload: undefined;
  StoreDeliveries: undefined;
  StoreOrderTracking: { orderId: string };
  Notifications: undefined;
  Profile: undefined;
  Orders: undefined;
  OrderDetail: { orderId: string };
  OrderTracking: { orderId: string };
  Settings:
    | { initialTab?: 'account' | 'preferences' | 'security' | 'notifications' }
    | undefined;
  Wishlist: undefined;
  AccountSettings:
    | { initialTab?: 'account' | 'preferences' | 'security' | 'notifications' }
    | undefined;
  StoreRegister: undefined;
  ProductDetail: { productId: string };
};

const Tab = createBottomTabNavigator<WholesalerTabParamList>();
const Stack = createNativeStackNavigator<WholesalerStackParamList>();

function WholesalerHeaderTitle(_props: { children?: string }) {
  return <BusinessHeaderBrand />;
}

function WholesalerUserMenu() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();
  const { store } = useSellerDashboard();
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [open, setOpen] = useState(false);

  const displayName = user?.fullname || user?.name || t('store.wholesaler') || 'Wholesaler';
  const isVerified = user?.isEmailVerified !== false;
  const storeLogo = store?.logo ? resolveImageUrl(store.logo) : null;

  const close = () => setOpen(false);
  const go = (screen: string, params?: any) => {
    close();
    navigation.navigate(screen, params);
  };
  const handleSignOut = () => {
    close();
    logout();
  };

  return (
    <>
      <TouchableOpacity style={styles.headerIconBtn} onPress={() => setOpen(true)}>
        {storeLogo ? (
          <Image source={{ uri: storeLogo }} style={styles.headerStoreLogo} />
        ) : (
          <UserIcon size={18} color={CustomerColors.primary} />
        )}
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.menuBackdrop} onPress={close}>
          <Pressable style={styles.menuCard} onPress={() => {}}>
            <View style={styles.menuHeader}>
              <View style={styles.menuHeaderRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.menuName} numberOfLines={1}>
                    {displayName}
                  </Text>
                  <Text style={styles.menuEmail} numberOfLines={1}>
                    {user?.email}
                  </Text>
                  <View style={styles.roleTag}>
                    <Text style={styles.roleTagText}>📦 {t('store.wholesaler') || 'Wholesaler'}</Text>
                  </View>
                </View>
                {isVerified ? (
                  <View style={styles.verifiedBadge}>
                    <CheckCircle size={9} color="#15803D" />
                    <Text style={styles.verifiedBadgeText}>{t('profile.verified') || 'Verified'}</Text>
                  </View>
                ) : (
                  <View style={styles.unverifiedBadge}>
                    <AlertCircle size={9} color="#B45309" />
                    <Text style={styles.unverifiedBadgeText}>{t('profile.verify') || 'Verify'}</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.menuLinks}>
              <TouchableOpacity style={styles.menuItem} onPress={() => go('Profile')}>
                <UserIcon size={15} color="#9CA3AF" />
                <Text style={styles.menuItemText}>{t('common.myProfile') || 'My Profile'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => go('WholesalerTabs')}>
                <Store size={15} color="#9CA3AF" />
                <Text style={styles.menuItemText}>{t('store.wholesalerDashboard') || 'Wholesale Dashboard'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => go('StoreDeliveries')}>
                <Truck size={15} color="#9CA3AF" />
                <Text style={styles.menuItemText}>{t('store.deliveriesTab') || 'Deliveries Log'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => go('AccountSettings', { initialTab: 'account' })}
              >
                <SettingsIcon size={15} color="#9CA3AF" />
                <Text style={styles.menuItemText}>{t('store.settingsTab') || 'Settings'}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={handleSignOut}>
                <LogOut size={15} color="#FF0000" />
                <Text style={[styles.menuItemText, { color: '#FF0000' }]}>{t('store.signOutBtn') || 'Sign Out'}</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

function WholesalerHeaderRight() {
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
        <Bell size={18} color={CustomerColors.primary} />
        {unreadCount > 0 && (
          <View style={styles.headerIconBadge}>
            <Text style={styles.headerIconBadgeText}>{unreadCount}</Text>
          </View>
        )}
      </TouchableOpacity>
      <WholesalerUserMenu />
      <LanguageSelectorModal
        visible={langModalVisible}
        onClose={() => setLangModalVisible(false)}
        isDark={isDark}
      />
    </View>
  );
}

function WholesalerTabs({ onActiveTabChange }: { onActiveTabChange?: (name: keyof WholesalerTabParamList) => void }) {
  const { newOrderCount } = useSellerDashboard();
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const rawAnalyticsLabel = t('admin.analytics') || 'Analytics';
  const analyticsLabel = rawAnalyticsLabel.charAt(0).toUpperCase() + rawAnalyticsLabel.slice(1);
  return (
    <BusinessBackgroundLayout isDark={isDark}>
    <Tab.Navigator
      tabBar={props => (
        <MerchantBottomTabBar
          {...props}
          overflowKeys={MERCHANT_OVERFLOW_KEYS}
          moreLabel={t('common.more') || 'More'}
          extraItems={[
            {
              key: 'StoreDeliveries',
              label: t('store.deliveriesTab') || 'Deliveries',
              isFocused: false,
              onPress: () => props.navigation.navigate('StoreDeliveries'),
              renderIcon: ({ color, size }) => <Truck color={color} size={size} />,
            },
          ]}
        />
      )}
      screenListeners={{
        state: e => {
          const st = (e.data as any)?.state;
          const activeRouteName = st?.routes?.[st?.index]?.name as keyof WholesalerTabParamList | undefined;
          if (activeRouteName && onActiveTabChange) onActiveTabChange(activeRouteName);
        },
      }}
      screenOptions={{
        sceneStyle: { backgroundColor: 'transparent' },
        headerShown: true,
        headerTitle: props => <WholesalerHeaderTitle {...props} />,
        headerRight: () => <WholesalerHeaderRight />,
        headerStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF', borderBottomColor: isDark ? '#1F2937' : '#EAEAEA' },
        headerTintColor: isDark ? '#F9FAFB' : '#111827',
        tabBarStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF', borderTopColor: isDark ? '#1F2937' : '#EAEAEA' },
        tabBarActiveTintColor: isDark ? '#2DD4BF' : CustomerColors.teal700,
        tabBarInactiveTintColor: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      }}
    >
      <Tab.Screen
        name="WholesalerOverview"
        component={MerchantOverviewScreen}
        options={{
          title: t('store.overview'),
          tabBarIcon: ({ color, size }) => <BarChart2 color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="WholesalerAnalytics"
        component={MerchantAnalyticsScreen}
        options={{
          title: analyticsLabel,
          tabBarIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="WholesalerCategories"
        component={MerchantCategoriesScreen}
        options={{
          title: t('store.categoriesTab'),
          tabBarIcon: ({ color, size }) => <Layers color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="WholesalerProducts"
        component={MerchantProductsScreen}
        options={{
          title: t('store.productsTab'),
          tabBarIcon: ({ color, size }) => <Package color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="WholesalerOffers"
        component={StoreOffersScreen}
        options={{
          title: t('store.offersTab'),
          tabBarIcon: ({ color, size }) => <Tag color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="WholesalerCustomers"
        component={StoreCustomersScreen}
        options={{
          title: t('store.customersTab'),
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="WholesalerOrders"
        component={SellerOrdersScreen}
        options={{
          title: t('store.ordersTab'),
          tabBarIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
          tabBarBadge: newOrderCount > 0 ? newOrderCount : undefined,
          tabBarBadgeStyle: { backgroundColor: '#FF0000' },
        }}
      />
      <Tab.Screen
        name="WholesalerSettings"
        component={SellerSettingsScreen}
        options={{
          title: t('store.settingsTab'),
          tabBarIcon: ({ color, size }) => <SettingsIcon color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
    </BusinessBackgroundLayout>
  );
}

function WholesalerDashboardGate({ children }: { children: React.ReactNode }) {
  const navigation = useNavigation<any>();
  const { loading, noStore } = useSellerDashboard();

  if (loading) {
    return (
      <RemiseLoading
        fullscreen
        message="Loading Wholesale Business..."
        subMessage="Fetching wholesale inventory & orders"
      />
    );
  }

  if (noStore) {
    return (
      <NoBusinessProfileView
        Icon={Truck}
        title="No wholesale business profile found"
        subtitle="Please register your wholesale business to start managing bulk orders."
        buttonLabel="Register Wholesale Business"
        onPress={() => navigation.navigate('StoreRegister')}
      />
    );
  }

  return <>{children}</>;
}

function WholesalerStackBar({
  activeTab,
  navigation,
}: {
  activeTab: keyof WholesalerTabParamList;
  navigation: any;
}) {
  const { newOrderCount } = useSellerDashboard();
  const { t } = useTranslation();

  const items: BusinessTabBarItem[] = [
    {
      key: 'WholesalerOverview',
      label: t('store.overview'),
      isFocused: activeTab === 'WholesalerOverview',
      onPress: () => navigation.navigate('WholesalerTabs', { screen: 'WholesalerOverview' }),
      renderIcon: ({ color, size }) => <BarChart2 color={color} size={size} />,
    },
    {
      key: 'WholesalerAnalytics',
      label: (() => {
        const raw = t('admin.analytics') || 'Analytics';
        return raw.charAt(0).toUpperCase() + raw.slice(1);
      })(),
      isFocused: activeTab === 'WholesalerAnalytics',
      onPress: () => navigation.navigate('WholesalerTabs', { screen: 'WholesalerAnalytics' }),
      renderIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
    },
    {
      key: 'WholesalerCategories',
      label: t('store.categoriesTab'),
      isFocused: activeTab === 'WholesalerCategories',
      onPress: () => navigation.navigate('WholesalerTabs', { screen: 'WholesalerCategories' }),
      renderIcon: ({ color, size }) => <Layers color={color} size={size} />,
    },
    {
      key: 'WholesalerProducts',
      label: t('store.productsTab'),
      isFocused: activeTab === 'WholesalerProducts',
      onPress: () => navigation.navigate('WholesalerTabs', { screen: 'WholesalerProducts' }),
      renderIcon: ({ color, size }) => <Package color={color} size={size} />,
    },
    {
      key: 'WholesalerOffers',
      label: t('store.offersTab'),
      isFocused: activeTab === 'WholesalerOffers',
      onPress: () => navigation.navigate('WholesalerTabs', { screen: 'WholesalerOffers' }),
      renderIcon: ({ color, size }) => <Tag color={color} size={size} />,
    },
    {
      key: 'WholesalerCustomers',
      label: t('store.customersTab'),
      isFocused: activeTab === 'WholesalerCustomers',
      onPress: () => navigation.navigate('WholesalerTabs', { screen: 'WholesalerCustomers' }),
      renderIcon: ({ color, size }) => <Users color={color} size={size} />,
    },
    {
      key: 'WholesalerOrders',
      label: t('store.ordersTab'),
      isFocused: activeTab === 'WholesalerOrders',
      badge: newOrderCount > 0 ? newOrderCount : undefined,
      onPress: () => navigation.navigate('WholesalerTabs', { screen: 'WholesalerOrders' }),
      renderIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
    },
    {
      key: 'WholesalerSettings',
      label: t('store.settingsTab'),
      isFocused: activeTab === 'WholesalerSettings',
      onPress: () => navigation.navigate('WholesalerTabs', { screen: 'WholesalerSettings' }),
      renderIcon: ({ color, size }) => <SettingsIcon color={color} size={size} />,
    },
  ];

  return (
    <MerchantStackTabBar
      items={items}
      overflowKeys={MERCHANT_OVERFLOW_KEYS}
      moreLabel={t('common.more') || 'More'}
      extraItems={[
        {
          key: 'StoreDeliveries',
          label: t('store.deliveriesTab') || 'Deliveries',
          isFocused: false,
          onPress: () => navigation.navigate('StoreDeliveries'),
          renderIcon: ({ color, size }) => <Truck color={color} size={size} />,
        },
      ]}
    />
  );
}

export default function WholesalerNavigator() {
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<keyof WholesalerTabParamList>('WholesalerOverview');

  const stackHeaderOptions = {
    headerShown: true,
    headerBackVisible: false,
    headerLeft: () => null,
    headerTitle: () => <BusinessHeaderBrand />,
    headerRight: () => <WholesalerHeaderRight />,
    headerStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF' },
    headerTintColor: isDark ? '#F9FAFB' : '#111827',
  };

  return (
    <SellerDashboardProvider>
      <WholesalerDashboardGate>
        <Stack.Navigator
          screenLayout={({ children, route, navigation }) =>
            route.name === 'WholesalerTabs' ? (
              children
            ) : (
              <BusinessBackgroundLayout isDark={isDark}>
                <View style={{ flex: 1 }}>{children}</View>
                <WholesalerStackBar activeTab={activeTab} navigation={navigation} />
              </BusinessBackgroundLayout>
            )
          }
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: 'transparent' },
            headerStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF' },
            headerTintColor: isDark ? '#F9FAFB' : '#111827',
          }}
        >
          <Stack.Screen name="WholesalerTabs">
            {() => <WholesalerTabs onActiveTabChange={setActiveTab} />}
          </Stack.Screen>
          <Stack.Screen
            name="NewOffer"
            component={NewOfferScreen}
            options={{ ...stackHeaderOptions, title: t('store.newOfferBtn') || 'Create Offer' }}
          />
          <Stack.Screen
            name="SellerCategories"
            component={MerchantCategoriesScreen}
            options={{ ...stackHeaderOptions, title: t('store.categoriesTab') || 'Wholesale Categories' }}
          />
          <Stack.Screen
            name="SellerProductForm"
            component={SellerProductFormScreen}
            options={{ ...stackHeaderOptions, title: t('store.productsTab') || 'Wholesale Product' }}
          />
          <Stack.Screen
            name="SellerManageBrands"
            component={SellerManageBrandsScreen}
            options={{ ...stackHeaderOptions, title: t('store.manageBrands') || 'Manage Wholesale Brands' }}
          />
          <Stack.Screen
            name="SellerScanUpload"
            component={SellerScanUploadScreen}
            options={{ ...stackHeaderOptions, title: t('store.scanPaperList') || 'Scan Paper & Add Product' }}
          />
          <Stack.Screen
            name="SellerBulkScanUpload"
            component={SellerBulkScanUploadScreen}
            options={{ ...stackHeaderOptions, title: t('store.bulkProductScan') || 'Scan Wholesale Product List' }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ ...stackHeaderOptions, title: t('common.myProfile') || 'Profile' }}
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
            options={{ ...stackHeaderOptions, title: t('order.trackOrder') || 'Track Order' }}
          />
          <Stack.Screen
            name="Settings"
            component={AccountSettingsScreen}
            options={{ ...stackHeaderOptions, title: t('settings.settingsTitle') || 'Settings' }}
          />
          <Stack.Screen
            name="Wishlist"
            component={WishlistScreen}
            options={{ ...stackHeaderOptions, title: t('common.myWishlist') || 'My Wishlist' }}
          />
          <Stack.Screen
            name="Notifications"
            component={NotificationScreen}
            options={{ ...stackHeaderOptions, title: t('common.notifications') || 'Notifications' }}
          />
          <Stack.Screen
            name="AccountSettings"
            component={AccountSettingsScreen}
            options={{ ...stackHeaderOptions, title: t('store.settingsTab') || 'Settings' }}
          />
          <Stack.Screen
            name="StoreDeliveries"
            component={StoreDeliveriesScreen}
            options={{ ...stackHeaderOptions, title: t('store.deliveriesTab') || 'Deliveries Log' }}
          />
          <Stack.Screen
            name="StoreOrderTracking"
            component={StoreOrderTrackingScreen}
            options={{ ...stackHeaderOptions, title: t('store.orderTracking') || 'Live Order Tracking' }}
          />
          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={{ ...stackHeaderOptions }}
          />
        </Stack.Navigator>
      </WholesalerDashboardGate>
    </SellerDashboardProvider>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: isDark ? '#0a0f1d' : CustomerColors.bg,
    padding: Spacing.xl,
    gap: 8,
  },
  loadingText: {
    fontSize: FontSizes.sm,
    color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
    marginTop: Spacing.sm,
  },
  noStoreIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: isDark ? 'rgba(15, 163, 177, 0.15)' : CustomerColors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  noStoreTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: isDark ? '#F9FAFB' : CustomerColors.black,
    textAlign: 'center',
    marginTop: 8,
  },
  noStoreSubtitle: {
    fontSize: FontSizes.sm,
    color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: Spacing.lg,
  },
  registerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: CustomerColors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 12,
    borderRadius: BorderRadius.lg,
  },
  registerBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontWeight: '700',
  },
  headerTitleWrap: { alignItems: 'center' },
  headerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerStoreName: {
    fontSize: 14,
    fontWeight: '800',
    color: isDark ? '#F9FAFB' : CustomerColors.black,
    maxWidth: 160,
  },
  roleBadge: {
    backgroundColor: isDark ? 'rgba(15, 163, 177, 0.15)' : CustomerColors.mint,
    borderWidth: 1,
    borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
    borderRadius: BorderRadius.pill,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  roleBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: isDark ? '#2DD4BF' : CustomerColors.teal700,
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
  headerStoreLogo: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(255,255,255,0.15)' : CustomerColors.steelBorder,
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
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'flex-end',
    paddingTop: 56,
    paddingRight: 12,
  },
  menuCard: {
    width: 250,
    backgroundColor: isDark ? '#111827' : '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  menuHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: isDark ? 'rgba(15, 163, 177, 0.15)' : '#DFF1F1',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
  },
  menuHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  menuName: { fontSize: 14, fontWeight: '800', color: isDark ? '#F9FAFB' : '#111827' },
  menuEmail: { fontSize: 11, color: isDark ? '#9CA3AF' : '#6B7280', marginTop: 1 },
  roleTag: {
    backgroundColor: isDark ? 'rgba(15, 163, 177, 0.15)' : 'rgba(15, 163, 177, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  roleTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: isDark ? '#2DD4BF' : CustomerColors.teal700,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: isDark ? 'rgba(34, 197, 94, 0.2)' : '#DCFCE7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  verifiedBadgeText: { fontSize: 9, fontWeight: '700', color: isDark ? '#4ADE80' : '#15803D' },
  unverifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: isDark ? 'rgba(217, 119, 6, 0.2)' : '#FEF3C7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  unverifiedBadgeText: { fontSize: 9, fontWeight: '700', color: isDark ? '#FBBF24' : '#B45309' },
  menuLinks: { paddingVertical: 4 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  menuItemText: { fontSize: 13, color: isDark ? '#E5E7EB' : '#374151', fontWeight: '500' },
  menuDivider: {
    height: 1,
    backgroundColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
    marginVertical: 4,
  },
});
