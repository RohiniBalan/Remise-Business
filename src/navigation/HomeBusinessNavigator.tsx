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
  Home,
  Store,
  LogOut,
  CheckCircle,
  AlertCircle,
  Layers,
  Plus,
  Truck,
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
import { resolveImageUrl } from '../utils/imageUrl';
import { BusinessTabBarItem } from '../components/navigation/BusinessBottomTabBar';
import MerchantBottomTabBar, { MerchantStackTabBar } from '../components/navigation/MerchantTabBar';

// Categories, Customers and Settings are collapsed into the bar's "More"
// sheet for Wholesaler/Home Business — there are too many tab destinations
// (8) to show one icon each without the row getting cramped and the labels
// unreadably small. Every item keeps its own route; this only changes which
// ones get a dedicated bar icon vs. live in the "More" sheet.
const MERCHANT_OVERFLOW_KEYS = ['HomeBusinessCategories', 'HomeBusinessCustomers', 'HomeBusinessSettings'];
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

export type HomeBusinessTabParamList = {
  HomeBusinessOverview: undefined;
  HomeBusinessAnalytics: undefined;
  HomeBusinessCategories: undefined;
  HomeBusinessProducts: undefined;
  HomeBusinessOffers: undefined;
  HomeBusinessCustomers: undefined;
  HomeBusinessOrders: undefined;
  HomeBusinessSettings: undefined;
};

export type HomeBusinessStackParamList = {
  HomeBusinessTabs: undefined;
  HomeBusinessOffers: undefined;
  HomeBusinessCustomers: undefined;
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

const Tab = createBottomTabNavigator<HomeBusinessTabParamList>();
const Stack = createNativeStackNavigator<HomeBusinessStackParamList>();

function HomeBusinessHeaderTitle(_props: { children?: string }) {
  return <BusinessHeaderBrand />;
}

function HomeBusinessUserMenu() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();
  const { store } = useSellerDashboard();
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [open, setOpen] = useState(false);

  const displayName = user?.fullname || user?.name || t('common.roleHomeBusiness') || 'Home Business Owner';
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
                    <Text style={styles.roleTagText}>🏠 {t('common.roleHomeBusiness') || 'Home Business'}</Text>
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
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => go('HomeBusinessTabs')}
              >
                <Store size={15} color="#9CA3AF" />
                <Text style={styles.menuItemText}>{t('common.homeBusinessDashboard') || 'Home Business Dashboard'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => go('StoreDeliveries')}
              >
                <Truck size={15} color="#9CA3AF" />
                <Text style={styles.menuItemText}>{t('store.deliveriesTab') || 'Deliveries Log'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => go('AccountSettings', { initialTab: 'account' })}
              >
                <SettingsIcon size={15} color="#9CA3AF" />
                <Text style={styles.menuItemText}>{t('settings.settingsTitle') || 'Settings'}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={handleSignOut}>
                <LogOut size={15} color="#FF0000" />
                <Text style={[styles.menuItemText, { color: '#FF0000' }]}>{t('common.signOut') || 'Sign Out'}</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

function HomeBusinessHeaderRight() {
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
      <HomeBusinessUserMenu />
      <LanguageSelectorModal
        visible={langModalVisible}
        onClose={() => setLangModalVisible(false)}
        isDark={isDark}
      />
    </View>
  );
}

function HomeBusinessTabs({ onActiveTabChange }: { onActiveTabChange?: (name: keyof HomeBusinessTabParamList) => void }) {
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
          const activeRouteName = st?.routes?.[st?.index]?.name as keyof HomeBusinessTabParamList | undefined;
          if (activeRouteName && onActiveTabChange) onActiveTabChange(activeRouteName);
        },
      }}
      screenOptions={{
        sceneStyle: { backgroundColor: 'transparent' },
        headerShown: true,
        headerTitle: props => <HomeBusinessHeaderTitle {...props} />,
        headerRight: () => <HomeBusinessHeaderRight />,
        headerStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF', borderBottomColor: isDark ? '#1F2937' : '#EAEAEA' },
        headerTintColor: isDark ? '#F9FAFB' : '#111827',
        tabBarStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF', borderTopColor: isDark ? '#1F2937' : '#EAEAEA' },
        tabBarActiveTintColor: isDark ? '#2DD4BF' : CustomerColors.teal700,
        tabBarInactiveTintColor: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      }}
    >
      <Tab.Screen
        name="HomeBusinessOverview"
        component={MerchantOverviewScreen}
        options={{
          title: t('store.overview'),
          tabBarIcon: ({ color, size }) => <BarChart2 color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="HomeBusinessAnalytics"
        component={MerchantAnalyticsScreen}
        options={{
          title: analyticsLabel,
          tabBarIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="HomeBusinessCategories"
        component={MerchantCategoriesScreen}
        options={{
          title: t('store.categoriesTab'),
          tabBarIcon: ({ color, size }) => <Layers color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="HomeBusinessProducts"
        component={MerchantProductsScreen}
        options={{
          title: t('store.productsTab'),
          tabBarIcon: ({ color, size }) => <Package color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="HomeBusinessOffers"
        component={StoreOffersScreen}
        options={{
          title: t('store.offersTab'),
          tabBarIcon: ({ color, size }) => <Tag color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="HomeBusinessCustomers"
        component={StoreCustomersScreen}
        options={{
          title: t('store.customersTab'),
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="HomeBusinessOrders"
        component={SellerOrdersScreen}
        options={{
          title: t('store.ordersTab'),
          tabBarIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
          tabBarBadge: newOrderCount > 0 ? newOrderCount : undefined,
          tabBarBadgeStyle: { backgroundColor: '#FF0000' },
        }}
      />
      <Tab.Screen
        name="HomeBusinessSettings"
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

function HomeBusinessDashboardGate({ children }: { children: React.ReactNode }) {
  const navigation = useNavigation<any>();
  const { loading, noStore } = useSellerDashboard();
  const { isDark } = useTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  if (loading) {
    return (
      <RemiseLoading
        fullscreen
        message="Loading Home Business..."
        subMessage="Fetching home business inventory & orders"
      />
    );
  }

  if (noStore) {
    return (
      <View style={styles.center}>
        <View style={styles.noStoreIconCircle}>
          <Home size={32} color={isDark ? '#2DD4BF' : CustomerColors.teal700} />
        </View>
        <Text style={styles.noStoreTitle}>No home business profile found</Text>
        <Text style={styles.noStoreSubtitle}>
          Please register your home business to start managing your artisan catalog.
        </Text>
        <TouchableOpacity
          style={styles.registerBtn}
          onPress={() => navigation.navigate('StoreRegister')}
        >
          <Plus size={16} color="#FFFFFF" />
          <Text style={styles.registerBtnText}>Register Home Business</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <>{children}</>;
}

function HomeBusinessStackBar({
  activeTab,
  navigation,
}: {
  activeTab: keyof HomeBusinessTabParamList;
  navigation: any;
}) {
  const { newOrderCount } = useSellerDashboard();
  const { t } = useTranslation();

  const items: BusinessTabBarItem[] = [
    {
      key: 'HomeBusinessOverview',
      label: t('store.overview'),
      isFocused: activeTab === 'HomeBusinessOverview',
      onPress: () => navigation.navigate('HomeBusinessTabs', { screen: 'HomeBusinessOverview' }),
      renderIcon: ({ color, size }) => <BarChart2 color={color} size={size} />,
    },
    {
      key: 'HomeBusinessAnalytics',
      label: (() => {
        const raw = t('admin.analytics') || 'Analytics';
        return raw.charAt(0).toUpperCase() + raw.slice(1);
      })(),
      isFocused: activeTab === 'HomeBusinessAnalytics',
      onPress: () => navigation.navigate('HomeBusinessTabs', { screen: 'HomeBusinessAnalytics' }),
      renderIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
    },
    {
      key: 'HomeBusinessCategories',
      label: t('store.categoriesTab'),
      isFocused: activeTab === 'HomeBusinessCategories',
      onPress: () => navigation.navigate('HomeBusinessTabs', { screen: 'HomeBusinessCategories' }),
      renderIcon: ({ color, size }) => <Layers color={color} size={size} />,
    },
    {
      key: 'HomeBusinessProducts',
      label: t('store.productsTab'),
      isFocused: activeTab === 'HomeBusinessProducts',
      onPress: () => navigation.navigate('HomeBusinessTabs', { screen: 'HomeBusinessProducts' }),
      renderIcon: ({ color, size }) => <Package color={color} size={size} />,
    },
    {
      key: 'HomeBusinessOffers',
      label: t('store.offersTab'),
      isFocused: activeTab === 'HomeBusinessOffers',
      onPress: () => navigation.navigate('HomeBusinessTabs', { screen: 'HomeBusinessOffers' }),
      renderIcon: ({ color, size }) => <Tag color={color} size={size} />,
    },
    {
      key: 'HomeBusinessCustomers',
      label: t('store.customersTab'),
      isFocused: activeTab === 'HomeBusinessCustomers',
      onPress: () => navigation.navigate('HomeBusinessTabs', { screen: 'HomeBusinessCustomers' }),
      renderIcon: ({ color, size }) => <Users color={color} size={size} />,
    },
    {
      key: 'HomeBusinessOrders',
      label: t('store.ordersTab'),
      isFocused: activeTab === 'HomeBusinessOrders',
      badge: newOrderCount > 0 ? newOrderCount : undefined,
      onPress: () => navigation.navigate('HomeBusinessTabs', { screen: 'HomeBusinessOrders' }),
      renderIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
    },
    {
      key: 'HomeBusinessSettings',
      label: t('store.settingsTab'),
      isFocused: activeTab === 'HomeBusinessSettings',
      onPress: () => navigation.navigate('HomeBusinessTabs', { screen: 'HomeBusinessSettings' }),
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

export default function HomeBusinessNavigator() {
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<keyof HomeBusinessTabParamList>('HomeBusinessOverview');

  const stackHeaderOptions = {
    headerShown: true,
    headerBackVisible: false,
    headerLeft: () => null,
    headerTitle: () => <BusinessHeaderBrand />,
    headerRight: () => <HomeBusinessHeaderRight />,
    headerStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF' },
    headerTintColor: isDark ? '#F9FAFB' : '#111827',
  };

  return (
    <SellerDashboardProvider>
      <HomeBusinessDashboardGate>
        <Stack.Navigator
          screenLayout={({ children, route, navigation }) =>
            route.name === 'HomeBusinessTabs' ? (
              children
            ) : (
              <BusinessBackgroundLayout isDark={isDark}>
                <View style={{ flex: 1 }}>{children}</View>
                <HomeBusinessStackBar activeTab={activeTab} navigation={navigation} />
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
          <Stack.Screen name="HomeBusinessTabs">
            {() => <HomeBusinessTabs onActiveTabChange={setActiveTab} />}
          </Stack.Screen>
          <Stack.Screen
            name="NewOffer"
            component={NewOfferScreen}
            options={{ ...stackHeaderOptions, title: 'Create Offer' }}
          />
          <Stack.Screen
            name="SellerCategories"
            component={MerchantCategoriesScreen}
            options={{ ...stackHeaderOptions, title: 'Artisan Categories' }}
          />
          <Stack.Screen
            name="SellerProductForm"
            component={SellerProductFormScreen}
            options={{ ...stackHeaderOptions, title: 'Artisan Product' }}
          />
          <Stack.Screen
            name="SellerManageBrands"
            component={SellerManageBrandsScreen}
            options={{ ...stackHeaderOptions, title: 'Manage Product Lines' }}
          />
          <Stack.Screen
            name="SellerScanUpload"
            component={SellerScanUploadScreen}
            options={{ ...stackHeaderOptions, title: 'Scan Paper & Add Product' }}
          />
          <Stack.Screen
            name="SellerBulkScanUpload"
            component={SellerBulkScanUploadScreen}
            options={{ ...stackHeaderOptions, title: 'Scan Product List' }}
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
            options={{ ...stackHeaderOptions, title: t('notifications.notificationsTitle') || 'Notifications' }}
          />
          <Stack.Screen
            name="AccountSettings"
            component={AccountSettingsScreen}
            options={{ ...stackHeaderOptions, title: t('settings.settingsTitle') || 'Settings' }}
          />
          <Stack.Screen
            name="StoreDeliveries"
            component={StoreDeliveriesScreen}
            options={{ ...stackHeaderOptions, title: 'Deliveries Log' }}
          />
          <Stack.Screen
            name="StoreOrderTracking"
            component={StoreOrderTrackingScreen}
            options={{ ...stackHeaderOptions, title: 'Live Order Tracking' }}
          />
          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={{ ...stackHeaderOptions }}
          />
        </Stack.Navigator>
      </HomeBusinessDashboardGate>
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
    backgroundColor: 'rgba(15, 163, 177, 0.15)',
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
