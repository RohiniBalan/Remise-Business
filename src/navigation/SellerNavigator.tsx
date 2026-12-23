import React, { useState, useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  BarChart2, Package, ShoppingBag, Settings as SettingsIcon, Bell, User as UserIcon, Truck,
  Store, LogOut, CheckCircle, AlertCircle,
  Layers, Tag, Users,
} from 'lucide-react-native';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Modal, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import RemiseLoading from '../components/common/RemiseLoading';
import BusinessBottomTabBar, { BusinessStaticTabBar, BusinessTabBarItem } from '../components/navigation/BusinessBottomTabBar';
import BusinessHeaderBrand from '../components/navigation/BusinessHeaderBrand';
import { BusinessBackgroundLayout } from '../components/navigation/BusinessAmbientBackground';
import { useTranslation } from '../i18n';
import { SellerDashboardProvider, useSellerDashboard } from '../context/SellerDashboardContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import SellerOverviewScreen from '../screens/seller/SellerOverviewScreen';
import SellerCategoriesScreen from '../screens/seller/SellerCategoriesScreen';
import SellerProductsScreen from '../screens/seller/SellerProductsScreen';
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
import OrdersScreen from '../screens/customer/OrdersScreen';
import OrderDetailScreen from '../screens/customer/OrderDetailScreen';
import OrderTrackingScreen from '../screens/customer/OrderTrackingScreen';
import ProductDetailScreen from '../screens/customer/ProductDetailScreen';
import WishlistScreen from '../screens/customer/WishlistScreen';
import StoreDeliveriesScreen from '../screens/store/StoreDeliveriesScreen';
import StoreOrderTrackingScreen from '../screens/store/StoreOrderTrackingScreen';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';
import { CustomerColors } from '../styles/theme';

export type SellerTabParamList = {
  SellerOverview: undefined;
  SellerCategories: undefined;
  SellerProducts: undefined;
  SellerOffers: undefined;
  SellerCustomers: undefined;
  SellerOrders: undefined;
  SellerSettings: undefined;
};

export type SellerStackParamList = {
  SellerTabs: undefined;
  SellerOffers: undefined;
  SellerCustomers: undefined;
  NewOffer: { offer?: any; targetCustomerId?: string; targetCustomerName?: string } | undefined;
  SellerCategories: undefined;
  SellerProductForm: { product?: any; initialTitle?: string; initialCategory?: string };
  SellerManageBrands: { typeKey: string; title: string; category: string; items: any[]; brandCount: number; totalStock: number };
  SellerScanUpload: undefined;
  SellerBulkScanUpload: undefined;
  StoreDeliveries: undefined;
  StoreOrderTracking: { orderId: string };
  Notifications: undefined;
  Profile: undefined;
  Orders: undefined;
  OrderDetail: { orderId: string };
  OrderTracking: { orderId: string };
  Settings: { initialTab?: 'account' | 'preferences' | 'security' | 'notifications' } | undefined;
  Wishlist: undefined;
  AccountSettings: { initialTab?: 'account' | 'preferences' | 'security' | 'notifications' } | undefined;
  ProductDetail: { productId: string };
};

const Tab = createBottomTabNavigator<SellerTabParamList>();
const Stack = createNativeStackNavigator<SellerStackParamList>();

function SellerHeaderTitle(_props: { children?: string }) {
  return <BusinessHeaderBrand />;
}

function SellerUserMenu() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [open, setOpen] = useState(false);

  const displayName = user?.fullname || user?.name || t('common.roleStoreOwner') || 'User';
  const isVerified = user?.isEmailVerified !== false;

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
        <UserIcon size={18} color={isDark ? '#2DD4BF' : CustomerColors.primary} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.menuBackdrop} onPress={close}>
          <Pressable style={styles.menuCard} onPress={() => {}}>
            <View style={styles.menuHeader}>
              <View style={styles.menuHeaderRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.menuName} numberOfLines={1}>{displayName}</Text>
                  <Text style={styles.menuEmail} numberOfLines={1}>{user?.email}</Text>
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
                <UserIcon size={15} color={isDark ? '#9CA3AF' : '#9CA3AF'} />
                <Text style={styles.menuItemText}>{t('common.myProfile') || 'My Profile'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={() => go('SellerTabs')}>
                <Store size={15} color={isDark ? '#9CA3AF' : '#9CA3AF'} />
                <Text style={styles.menuItemText}>{t('store.myStore') || 'My Store'}</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              <TouchableOpacity style={styles.menuItem} onPress={() => go('AccountSettings', { initialTab: 'account' })}>
                <SettingsIcon size={15} color={isDark ? '#9CA3AF' : '#9CA3AF'} />
                <Text style={styles.menuItemText}>{t('settings.settingsTitle') || 'Settings'}</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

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

function SellerHeaderRight() {
  const navigation = useNavigation<any>();
  const { unreadCount } = useUnreadNotifications();
  const { isDark } = useTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  return (
    <View style={styles.headerIconRow}>
      <TouchableOpacity style={styles.headerIconBtn} onPress={() => navigation.navigate('Notifications')}>
        <Bell size={18} color={isDark ? '#2DD4BF' : CustomerColors.primary} />
        {unreadCount > 0 && <View style={styles.headerIconBadge}><Text style={styles.headerIconBadgeText}>{unreadCount}</Text></View>}
      </TouchableOpacity>
      <SellerUserMenu />
    </View>
  );
}

function SellerTabs({ onActiveTabChange }: { onActiveTabChange?: (name: keyof SellerTabParamList) => void }) {
  const { isDark } = useTheme();
  return (
    <BusinessBackgroundLayout isDark={isDark}>
    <Tab.Navigator
      tabBar={props => <BusinessBottomTabBar {...props} />}
      screenListeners={{
        state: e => {
          const st = (e.data as any)?.state;
          const activeRouteName = st?.routes?.[st?.index]?.name as keyof SellerTabParamList | undefined;
          if (activeRouteName && onActiveTabChange) onActiveTabChange(activeRouteName);
        },
      }}
      screenOptions={{
        sceneStyle: { backgroundColor: 'transparent' },
        headerShown: true,
        headerTitle: props => <SellerHeaderTitle {...props} />,
        headerRight: () => <SellerHeaderRight />,
        headerStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF', borderBottomColor: isDark ? '#1F2937' : '#EAEAEA' },
        headerTintColor: isDark ? '#F9FAFB' : '#111827',
        tabBarStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF', borderTopColor: isDark ? '#1F2937' : '#EAEAEA' },
        tabBarActiveTintColor: isDark ? '#2DD4BF' : CustomerColors.teal700,
        tabBarInactiveTintColor: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      }}
    >
      <Tab.Screen name="SellerOverview" component={SellerOverviewScreen} options={{ title: 'Overview', tabBarIcon: ({ color, size }) => <BarChart2 color={color} size={size} /> }} />
      <Tab.Screen name='SellerCategories' component={SellerCategoriesScreen} options={{ title: 'Categories', tabBarIcon: ({ color, size }) => <Layers color={color} size={size} /> }} />
      <Tab.Screen name="SellerProducts" component={SellerProductsScreen} options={{ title: 'Products', tabBarIcon: ({ color, size }) => <Package color={color} size={size} /> }} />
      <Tab.Screen name="SellerOffers" component={StoreOffersScreen} options={{ title: 'Offers', tabBarIcon: ({ color, size }) => <Tag color={color} size={size} /> }} />
      <Tab.Screen name="SellerCustomers" component={StoreCustomersScreen} options={{ title: 'Customers', tabBarIcon: ({ color, size }) => <Users color={color} size={size} /> }} />
      <Tab.Screen name="SellerOrders" component={SellerOrdersScreen} options={{ title: 'Incoming Orders', tabBarIcon: ({ color, size }) => <ShoppingBag color={color} size={size} /> }} />
      <Tab.Screen name="SellerSettings" component={SellerSettingsScreen} options={{ title: 'Settings', tabBarIcon: ({ color, size }) => <SettingsIcon color={color} size={size} /> }} />
    </Tab.Navigator>
    </BusinessBackgroundLayout>
  );
}

function DashboardGate({ children }: { children: React.ReactNode }) {
  const { loading, noStore } = useSellerDashboard();
  const { isDark } = useTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  if (loading) {
    return (
      <RemiseLoading
        fullscreen
        message="Loading Dashboard..."
        subMessage="Fetching store profile & data"
      />
    );
  }

  if (noStore) {
    return (
      <View style={styles.center}>
        <Truck size={40} color={CustomerColors.teal600} />
        <Text style={styles.noStoreTitle}>No business profile found</Text>
        <Text style={styles.noStoreSubtitle}>Please register your business first.</Text>
      </View>
    );
  }

  return <>{children}</>;
}

function SellerStackBar({
  activeTab,
  navigation,
}: {
  activeTab: keyof SellerTabParamList;
  navigation: any;
}) {
  const items: BusinessTabBarItem[] = [
    {
      key: 'SellerOverview',
      label: 'Overview',
      isFocused: activeTab === 'SellerOverview',
      onPress: () => navigation.navigate('SellerTabs', { screen: 'SellerOverview' }),
      renderIcon: ({ color, size }) => <BarChart2 color={color} size={size} />,
    },
    {
      key: 'SellerCategories',
      label: 'Categories',
      isFocused: activeTab === 'SellerCategories',
      onPress: () => navigation.navigate('SellerTabs', { screen: 'SellerCategories' }),
      renderIcon: ({ color, size }) => <Layers color={color} size={size} />,
    },
    {
      key: 'SellerProducts',
      label: 'Products',
      isFocused: activeTab === 'SellerProducts',
      onPress: () => navigation.navigate('SellerTabs', { screen: 'SellerProducts' }),
      renderIcon: ({ color, size }) => <Package color={color} size={size} />,
    },
    {
      key: 'SellerOffers',
      label: 'Offers',
      isFocused: activeTab === 'SellerOffers',
      onPress: () => navigation.navigate('SellerTabs', { screen: 'SellerOffers' }),
      renderIcon: ({ color, size }) => <Tag color={color} size={size} />,
    },
    {
      key: 'SellerCustomers',
      label: 'Customers',
      isFocused: activeTab === 'SellerCustomers',
      onPress: () => navigation.navigate('SellerTabs', { screen: 'SellerCustomers' }),
      renderIcon: ({ color, size }) => <Users color={color} size={size} />,
    },
    {
      key: 'SellerOrders',
      label: 'Incoming Orders',
      isFocused: activeTab === 'SellerOrders',
      onPress: () => navigation.navigate('SellerTabs', { screen: 'SellerOrders' }),
      renderIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
    },
    {
      key: 'SellerSettings',
      label: 'Settings',
      isFocused: activeTab === 'SellerSettings',
      onPress: () => navigation.navigate('SellerTabs', { screen: 'SellerSettings' }),
      renderIcon: ({ color, size }) => <SettingsIcon color={color} size={size} />,
    },
  ];

  return <BusinessStaticTabBar items={items} />;
}

export default function SellerNavigator() {
  const { isDark } = useTheme();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<keyof SellerTabParamList>('SellerOverview');

  const stackHeaderOptions = {
    headerShown: true,
    headerBackVisible: false,
    headerLeft: () => null,
    headerTitle: () => <BusinessHeaderBrand />,
    headerRight: () => <SellerHeaderRight />,
    headerStyle: { backgroundColor: isDark ? '#111827' : '#FFFFFF' },
    headerTintColor: isDark ? '#F9FAFB' : '#111827',
  };

  return (
    <SellerDashboardProvider>
      <DashboardGate>
        <Stack.Navigator
          screenLayout={({ children, route, navigation }) =>
            route.name === 'SellerTabs' ? (
              children
            ) : (
              <BusinessBackgroundLayout isDark={isDark}>
                <View style={{ flex: 1 }}>{children}</View>
                <SellerStackBar activeTab={activeTab} navigation={navigation} />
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
          <Stack.Screen name="SellerTabs">
            {() => <SellerTabs onActiveTabChange={setActiveTab} />}
          </Stack.Screen>
          <Stack.Screen name="NewOffer" component={NewOfferScreen} options={{ ...stackHeaderOptions, title: 'Create Offer' }} />
          <Stack.Screen name="SellerCategories" component={SellerCategoriesScreen} options={{ ...stackHeaderOptions, title: 'Categories'}} />
          <Stack.Screen name="SellerProductForm" component={SellerProductFormScreen} options={{ ...stackHeaderOptions, title: 'Product' }} />
          <Stack.Screen name="SellerManageBrands" component={SellerManageBrandsScreen} options={{ ...stackHeaderOptions, title: 'Manage Brands' }} />
          <Stack.Screen name="SellerScanUpload" component={SellerScanUploadScreen} options={{ ...stackHeaderOptions, title: 'Scan Paper & Add Product' }} />
          <Stack.Screen name="SellerBulkScanUpload" component={SellerBulkScanUploadScreen} options={{ ...stackHeaderOptions, title: 'Scan Product List' }} />
          <Stack.Screen name="StoreDeliveries" component={StoreDeliveriesScreen} options={{ ...stackHeaderOptions }} />
          <Stack.Screen name="StoreOrderTracking" component={StoreOrderTrackingScreen} options={{ ...stackHeaderOptions }} />
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ ...stackHeaderOptions, title: t('common.myProfile') || 'Profile' }} />
          <Stack.Screen name="Orders" component={OrdersScreen} options={{ ...stackHeaderOptions, title: t('common.myOrders') || 'My Orders' }} />
          <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ ...stackHeaderOptions }} />
          <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} options={{ ...stackHeaderOptions }} />
          <Stack.Screen name="Settings" component={AccountSettingsScreen} options={{ ...stackHeaderOptions, title: t('settings.settingsTitle') || 'Settings' }} />
          <Stack.Screen name="Wishlist" component={WishlistScreen} options={{ ...stackHeaderOptions, title: t('common.myWishlist') || 'My Wishlist' }} />
          <Stack.Screen name="Notifications" component={NotificationScreen} options={{ ...stackHeaderOptions, title: t('notifications.notificationsTitle') || 'Notifications' }} />
          <Stack.Screen name="AccountSettings" component={AccountSettingsScreen} options={{ ...stackHeaderOptions, title: t('settings.settingsTitle') || 'Settings' }} />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ ...stackHeaderOptions }} />
        </Stack.Navigator>
      </DashboardGate>
    </SellerDashboardProvider>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: isDark ? '#0a0f1d' : CustomerColors.bg, padding: 32, gap: 8 },
  noStoreTitle: { fontSize: 18, fontWeight: '700', color: isDark ? '#F9FAFB' : CustomerColors.black, textAlign: 'center', marginTop: 8 },
  noStoreSubtitle: { fontSize: 13, color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, textAlign: 'center' },
  headerTitleWrap: { alignItems: 'center' },
  headerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headerStoreName: { fontSize: 15, fontWeight: '800', color: isDark ? '#F9FAFB' : CustomerColors.black, maxWidth: 220 },
  headerTabTitle: { fontSize: 11, color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, marginTop: 1 },
  headerIconRow: { flexDirection: 'row', gap: 2, marginRight: 8, alignItems: 'center' },
  headerIconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  headerIconBadge: { position: 'absolute', top: 1, right: 1, backgroundColor: CustomerColors.primary, borderRadius: 8, minWidth: 16, height: 16, borderWidth: 1.5, borderColor: isDark ? '#111827' : '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  headerIconBadgeText: { color: '#fff', fontSize: 9, lineHeight: 11, fontWeight: '800', includeFontPadding: false, textAlign: 'center' },
  menuBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'flex-end', paddingTop: 56, paddingRight: 12 },
  menuCard: { width: 250, backgroundColor: isDark ? '#111827' : '#fff', borderRadius: 16, borderWidth: 1, borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder, overflow: 'hidden', elevation: 6, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  menuHeader: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: isDark ? 'rgba(15, 163, 177, 0.15)' : '#DFF1F1', borderBottomWidth: 1, borderBottomColor: isDark ? '#1F2937' : CustomerColors.steelBorder },
  menuHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  menuName: { fontSize: 14, fontWeight: '800', color: isDark ? '#F9FAFB' : '#111827' },
  menuEmail: { fontSize: 11, color: isDark ? '#9CA3AF' : '#6B7280', marginTop: 1 },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: isDark ? 'rgba(34, 197, 94, 0.2)' : '#DCFCE7', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999 },
  verifiedBadgeText: { fontSize: 9, fontWeight: '700', color: isDark ? '#4ADE80' : '#15803D' },
  unverifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: isDark ? 'rgba(217, 119, 6, 0.2)' : '#FEF3C7', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999 },
  unverifiedBadgeText: { fontSize: 9, fontWeight: '700', color: isDark ? '#FBBF24' : '#B45309' },
  menuLinks: { paddingVertical: 4 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 11 },
  menuItemText: { fontSize: 13, color: isDark ? '#E5E7EB' : '#374151', fontWeight: '500' },
  menuDivider: { height: 1, backgroundColor: isDark ? '#1F2937' : CustomerColors.steelBorder, marginVertical: 4 },
});
