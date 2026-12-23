import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
  Modal,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import {
  ArrowLeft,
  Camera,
  CheckCircle,
  AlertCircle,
  CreditCard,
  ShoppingBag,
  Gift,
  MapPin,
  Shield,
  Store,
  Save,
  LogOut,
  LogIn,
  User,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Calendar,
  Bell,
  ChevronDown,
  ChevronRight,
  X,
  Tag,
  Package,
  Settings as SettingsIcon,
  Truck,
  Pencil,
  SlidersHorizontal,
} from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { launchImageLibrary } from 'react-native-image-picker';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useUnreadNotifications } from '../../hooks/useUnreadNotifications';
import { authApi } from '../../api/authApi';
import {
  CustomerColors,
  Spacing,
  FontSizes,
  BorderRadius,
} from '../../styles/theme';
import { indianStates, getCities } from '../../utils/indiaLocation';
import {
  LocationSelectField,
  normalizeLoc,
  lookupPincode,
} from '../../components/common/LocationSelectField';
import { mergeCategories } from '../../utils/storeCategories';
import { storeProductApi } from '../../api/storeProductApi';
import { storeApi } from '../../api/storeApi';
import { useOptionalStoreDashboard } from '../../context/StoreDashboardContext';
import { useOptionalSellerDashboard } from '../../context/SellerDashboardContext';
import { resolveImageUrl } from '../../utils/imageUrl';
import { smartOrderApi } from '../../api/smartOrderApi';
import { orderApi } from '../../api/orderApi';
import { useSafeAreaInsets, initialWindowMetrics } from 'react-native-safe-area-context';
import { useTranslation, translateCategory, translateState, translateCity, getCreditTranslations } from '../../i18n';
import ChangeContactModal from '../../components/common/ChangeContactModal';
import { getContactChangeTranslations } from '../../i18n';

type TabKey = 'overview' | 'addresses' | 'security';

type Address = {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  apartment?: string;
  isDefault?: boolean;
};

// Same street + pin code = same address (used to avoid duplicates)
const addrKey = (a: { street?: string; address?: string; pinCode?: string }) =>
  `${String(a.street || a.address || '').trim().toLowerCase().replace(/\s+/g, ' ')}|${String(a.pinCode || '').trim()}`;

// State for a city name, for order addresses saved without a state
const stateForCity = (city: string) => {
  const c = normalizeLoc(city);
  if (!c) return '';
  const match = indianStates.find(s => getCities(s.isoCode).some((x: any) => normalizeLoc(x.name) === c));
  return match ? match.name : '';
};

// Stop waiting on a slow request after `ms`
const withTimeout = <T,>(p: Promise<T>, ms = 15000) =>
  Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

// Mirrors the server's address validation (auth-service updateProfile)
const isSavableAddress = (a: Address) =>
  String(a.fullName || '').trim().length >= 2 &&
  String(a.phone || '').replace(/\D/g, '').length === 10 &&
  String(a.street || '').trim().length >= 3 &&
  !!String(a.state || '').trim() &&
  !!String(a.city || '').trim() &&
  /^\d{6}$/.test(String(a.pinCode || '').trim());

interface StoreProfile {
  name: string;
  category: string;
  address: string;
  workingHours: string;
  deliveryRadius: string;
  minimumOrderAmount: string;
}

interface BusinessDetails {
  gst: string;
  license: string;
  taxDetails: string;
  pan: string;
  fssai: string;
}

interface ProfileData {
  addresses: Address[];
  paymentMethods: string[];
  wishlist: string[];
  savedCart: string[];
  rewardsCoupons: string[];
  recentOrders: string[];
  recentlyViewedProducts: string[];
  favoriteStores: string[];

  upiId: string;

  storeProfile: StoreProfile;

  businessDetails: BusinessDetails;

  [key: string]: any;
}

const GENDER_OPTIONS = [
  { key: 'male', label: 'Male' },
  { key: 'female', label: 'Female' },
  { key: 'other', label: 'Other' },
  { key: 'prefer_not_to_say', label: 'Prefer not to say' },
];

// dob is stored as 'YYYY-MM-DD'; this just formats it for display
const formatDob = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso; // fall back to raw string for legacy values
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  // Under a navigator header the top inset reads 0, but the full-screen pages
  // and sheet below cover the status bar, so they use the device's own insets.
  const deviceTopInset = Math.max(
    insets.top,
    initialWindowMetrics?.insets.top ?? 0,
    Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
  );
  const deviceBottomInset = Math.max(insets.bottom, initialWindowMetrics?.insets.bottom ?? 0);
  const navigation = useNavigation<any>();
  const { user, updateUser, logout, login } = useAuth();
  const storeDash = useOptionalStoreDashboard();
  const sellerDash = useOptionalSellerDashboard();
  const dashboardStore = storeDash?.store || sellerDash?.store || null;
  const refreshDashboard = storeDash?.refresh || sellerDash?.refresh;
  const [storeInfo, setStoreInfo] = useState<{ _id: string; logo?: string | null } | null>(
    dashboardStore?._id ? { _id: dashboardStore._id, logo: dashboardStore.logo || null } : null,
  );
  const { isDark } = useTheme();
  const { t, language } = useTranslation();
  const cr = useMemo(() => getCreditTranslations(language), [language]);
  const { unreadCount } = useUnreadNotifications();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [editOpen, setEditOpen] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [openSection, setOpenSection] = useState<Exclude<TabKey, 'overview'> | null>(null);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [changeContactOpen, setChangeContactOpen] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState<{
    visible: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
  }>({
    visible: false,
    type: 'success',
    title: '',
    message: '',
  });
  const [form, setForm] = useState<{
    fullname: string;
    email: string;
    mobilenumber: string;
    dob: string;
    gender: string;
    avatar: string;
    profileData: ProfileData;
  }>({
    fullname: user?.fullname || '',
    email: user?.email || '',
    mobilenumber: user?.mobilenumber || '',
    dob: user?.dob || (user?.profileData as any)?.dob || '',
    gender: user?.gender || (user?.profileData as any)?.gender || '',
    avatar: user?.avatar || (user?.profileData as any)?.avatar || '',

    profileData: {
      addresses: [],
      paymentMethods: [],
      wishlist: [],
      savedCart: [],
      rewardsCoupons: [],
      recentOrders: [],
      recentlyViewedProducts: [],
      favoriteStores: [],

      upiId: '',

      storeProfile: {
        name: '',
        category: '',
        address: '',
        workingHours: '',
        deliveryRadius: '',
        minimumOrderAmount: '',
      },

      businessDetails: {
        gst: '',
        license: '',
        taxDetails: '',
        pan: '',
        fssai: '',
      },

      ...((user?.profileData as any) || {}),
    },
  });

  const [initialForm, setInitialForm] = useState<typeof form | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user && !initialForm) {
      const initForm = {
        fullname: user.fullname || '',
        email: user.email || '',
        mobilenumber: user.mobilenumber || '',
        dob: user.dob || (user.profileData as any)?.dob || '',
        gender: user.gender || (user.profileData as any)?.gender || '',
        avatar: user.avatar || (user.profileData as any)?.avatar || '',
        profileData: {
          addresses: [],
          paymentMethods: [],
          wishlist: [],
          savedCart: [],
          rewardsCoupons: [],
          recentOrders: [],
          recentlyViewedProducts: [],
          favoriteStores: [],
          upiId: '',
          storeProfile: {
            name: '',
            category: '',
            address: '',
            workingHours: '',
            deliveryRadius: '',
            minimumOrderAmount: '',
          },
          businessDetails: {
            gst: '',
            license: '',
            taxDetails: '',
            pan: '',
            fssai: '',
          },
          ...((user.profileData as any) || {}),
        },
      };
      setForm(initForm);
      setInitialForm(initForm);
    }
  }, [user, initialForm]);

  useEffect(() => {
    if (dashboardStore?._id) {
      setStoreInfo({ _id: dashboardStore._id, logo: dashboardStore.logo || null });
    }
  }, [dashboardStore?._id, dashboardStore?.logo]);

  // Show the address given at store creation in the Addresses tab
  const profileLoaded = !!initialForm;
  useEffect(() => {
    if (!profileLoaded) return;
    if (!['store_owner', 'whole_saler', 'wholesaler', 'home_business', 'home_seller'].includes(user?.role || '')) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await storeApi.getMyStore();
        const store = res.data?.data;
        const storeAddr = store?.address || {};
        if (cancelled || !store) return;
        setStoreInfo({ _id: store._id, logo: store.logo || null });
        const norm = (v: any) => String(v || '').trim().toLowerCase();
        const withStoreAddress = <T extends { profileData: ProfileData }>(prev: T): T => {
          const existing: Address[] = prev.profileData.addresses || [];
          if (prev.profileData.storeAddressRemoved || !storeAddr.street) return prev;
          const alreadyListed = existing.some(
            a =>
              a.id === 'store-address' ||
              (norm(a.street) === norm(storeAddr.street) && norm(a.pinCode) === norm(storeAddr.pinCode)),
          );
          if (alreadyListed) return prev;
          const storeAddress: Address = {
            id: 'store-address',
            label: 'Store',
            fullName: store.ownerName || '',
            phone: String(store.phone || '').replace(/\D/g, ''),
            street: storeAddr.street || '',
            city: storeAddr.city || '',
            state: storeAddr.state || '',
            pinCode: storeAddr.pinCode || '',
            isDefault: !existing.some(a => a.isDefault),
          };
          return { ...prev, profileData: { ...prev.profileData, addresses: [storeAddress, ...existing] } };
        };
        // Prefill the Store tab with the details given at store creation
        const withStoreDetails = <T extends { profileData: ProfileData }>(prev: T): T => {
          const sp: any = prev.profileData.storeProfile || {};
          const bd: any = prev.profileData.businessDetails || {};
          return {
            ...prev,
            profileData: {
              ...prev.profileData,
              storeProfile: {
                ...sp,
                name: store.name || sp.name || '',
                category: store.category || sp.category || '',
                address:
                  [storeAddr.street, storeAddr.city, storeAddr.state, storeAddr.pinCode]
                    .filter(Boolean)
                    .join(', ') || sp.address || '',
                workingHours: store.workingHours || sp.workingHours || '',
                deliveryRadius: store.deliveryRadius ? String(store.deliveryRadius) : sp.deliveryRadius || '',
                description: store.description || sp.description || '',
              },
              businessDetails: {
                ...bd,
                fssai: store.fssai || store.businessDetails?.fssaiNumber || bd.fssai || '',
                gst: store.gstin || store.businessDetails?.gstin || bd.gst || '',
                pan: store.pan || store.businessDetails?.pan || bd.pan || '',
              },
            },
          };
        };
        setForm(prev => withStoreAddress(withStoreDetails(prev)));
        setInitialForm(prev => (prev ? withStoreAddress(withStoreDetails(prev)) : prev));
      } catch (err) {
        console.log(err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profileLoaded, user?.role]);

  // Keep the Addresses list in step with the account (e.g. an address saved
  // at checkout) and add the delivery addresses used on past orders. An
  // address the user deleted is remembered in removedAddressKeys so an old
  // order does not bring it back.
  const formRef = useRef(form);
  formRef.current = form;
  const updateUserRef = useRef(updateUser);
  updateUserRef.current = updateUser;
  const userId = user?._id;
  const userEmail = user?.email || '';
  useFocusEffect(
    useCallback(() => {
      if (!profileLoaded || !userId) return;
      let cancelled = false;
      (async () => {
        const [profileRes, smartRes, legacyRes] = await Promise.allSettled([
          withTimeout(authApi.getProfile()),
          withTimeout(smartOrderApi.getMyOrders(userId, userEmail)),
          withTimeout(orderApi.getMyOrders(userId, userEmail)),
        ]);
        if (cancelled) return;
        const fresh: any = profileRes.status === 'fulfilled' ? profileRes.value?.data?.data : null;
        const serverList: Address[] | null = Array.isArray(fresh?.profileData?.addresses)
          ? fresh.profileData.addresses
          : null;
        const removedKeys = new Set<string>([
          ...((formRef.current.profileData.removedAddressKeys as string[]) || []),
          ...((fresh?.profileData?.removedAddressKeys as string[]) || []),
        ]);
        const orders: any[] = [smartRes, legacyRes]
          .flatMap(r =>
            r.status === 'fulfilled' && Array.isArray(r.value?.data?.data) ? r.value.data.data : [],
          )
          .sort(
            (a, b) => new Date(b?.createdAt || 0).getTime() - new Date(a?.createdAt || 0).getTime(),
          );
        const fallbackName = String(fresh?.fullname || formRef.current.fullname || '').trim();
        const fallbackPhone = String(fresh?.mobilenumber || formRef.current.mobilenumber || '')
          .replace(/\D/g, '')
          .slice(-10);
        const fromOrders: Address[] = [];
        orders.forEach((o, i) => {
          const s = o?.shippingAddress;
          if (!s || typeof s !== 'object') return;
          const street = String(s.address || s.street || '').trim();
          const city = String(s.city || '').trim();
          const state = String(s.state || '').trim() || stateForCity(city);
          const pinCode = String(s.pinCode || s.pincode || '').trim();
          const fullName =
            String([s.firstName, s.lastName].filter(Boolean).join(' ') || s.fullName || o.customerName || '').trim() ||
            fallbackName;
          const phone =
            String(s.phone || o.customerPhone || '').replace(/\D/g, '').slice(-10) || fallbackPhone;
          const candidate: Address = {
            id: `addr_order_${Date.now()}_${i}`,
            label: 'Home',
            fullName,
            phone,
            street,
            apartment: String(s.apartment || '').trim(),
            city,
            state,
            pinCode,
          };
          if (isSavableAddress(candidate)) fromOrders.push(candidate);
        });

        const merge = (local: Address[]) => {
          const base: Address[] = serverList ? [...serverList] : [...local];
          // Keep the store address, which is shown from the store record and may not be saved yet
          local.forEach(a => {
            if (a.id === 'store-address' && !base.some(b => b.id === a.id || addrKey(b) === addrKey(a))) {
              base.unshift(a);
            }
          });
          const seen = new Set(base.map(addrKey));
          const extra = fromOrders.filter(a => {
            const k = addrKey(a);
            if (seen.has(k) || removedKeys.has(k)) return false;
            seen.add(k);
            return true;
          });
          if (extra.length && !base.some(a => a.isDefault)) extra[0] = { ...extra[0], isDefault: true };
          return { list: [...base, ...extra], extra };
        };
        const apply = <T extends { profileData: ProfileData }>(prev: T): T => ({
          ...prev,
          profileData: { ...prev.profileData, addresses: merge(prev.profileData.addresses || []).list },
        });
        setForm(prev => apply(prev));
        setInitialForm(prev => (prev ? apply(prev) : prev));

        const { list, extra } = merge(formRef.current.profileData.addresses || []);
        if (extra.length === 0) return;
        // Save them to the account so checkout offers them as saved addresses too
        const savable = list.filter(isSavableAddress);
        try {
          await authApi.updateProfile({ addresses: savable });
          if (!cancelled) {
            await updateUserRef.current({
              profileData: { ...(fresh?.profileData || formRef.current.profileData), addresses: savable },
            } as any);
          }
        } catch (err) {
          console.log(err);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [profileLoaded, userId, userEmail]),
  );

  useEffect(() => {
    navigation.setOptions({
      title: t('common.myProfile') || 'Profile',
    });
  }, [navigation, language, t]);

  useEffect(() => {
  const loadCategories = async () => {
    try {
      const res = await storeProductApi.getCategories();
      setCategories(res.data.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  loadCategories();
}, []);

  const categoryOptions = useMemo(
    () =>
      mergeCategories(categories || []).map(c => ({
        key: c.name,
        label: translateCategory(c.name, language),
      })),
    [categories, language]
  );

  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [addressDraft, setAddressDraft] = useState<Address>({
    id: `${Date.now()}`,
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pinCode: '',
    isDefault: true,
  });
  const [addressEditorOpen, setAddressEditorOpen] = useState(false);
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);

  const [draftCities, setDraftCities] = useState<any[]>([]);

  const findState = useCallback((value: string) => {
    const v = normalizeLoc(value);
    if (!v) return undefined;
    return indianStates.find(
      s => normalizeLoc(s.name) === v || normalizeLoc(s.isoCode) === v,
    );
  }, []);

  useEffect(() => {
    if (!addressDraft.state) {
      setDraftCities([]);
      return;
    }
    const state = findState(addressDraft.state);
    setDraftCities(state ? getCities(state.isoCode) : []);
  }, [addressDraft.state, findState]);

  const stateOptions = useMemo(
    () =>
      indianStates.map(s => ({
        key: s.isoCode,
        canonicalName: s.name,
        label: translateState(s.name, language),
      })),
    [language],
  );
  const draftCityOptions = useMemo(
    () =>
      draftCities.map((c: any) => ({
        key: c.name,
        canonicalName: c.name,
        label: translateCity(c.name, language),
      })),
    [draftCities, language],
  );

  const handleDraftStateSelect = (isoCode: string, _label: string) => {
    const matched = indianStates.find(s => s.isoCode === isoCode);
    const canonicalName = matched ? matched.name : isoCode;
    setAddressDraft(prev => ({ ...prev, state: canonicalName, city: '', pinCode: '' }));
    setDraftCities(getCities(isoCode));
  };

  const handleDraftCitySelect = async (cityName: string) => {
    setAddressDraft(prev => ({ ...prev, city: cityName }));
    if (!cityName) return;
    const pin = await lookupPincode(cityName, addressDraft.state);
    if (pin) setAddressDraft(prev => ({ ...prev, pinCode: pin }));
  };

  const isStoreRole = ['store_owner', 'whole_saler', 'wholesaler', 'home_business', 'home_seller'].includes(user?.role || '');

  // t() returns the key itself when a translation is missing
  const tr = useCallback(
    (key: string, fallback: string) => {
      const v = t(key);
      return v && v !== key && v !== key.split('.').pop() ? v : fallback;
    },
    [t],
  );

  const sectionTitles: Record<Exclude<TabKey, 'overview'>, string> = {
    addresses: t('profile.addressesTab'),
    security: t('profile.securityTab'),
  };

  const savedAddresses: Address[] = form.profileData.addresses || [];
  const defaultCity = (savedAddresses.find(a => a.isDefault) || savedAddresses[0])?.city || '';

  const genderOptions = useMemo(() => [
    { key: 'male', label: t('profile.genderMale') },
    { key: 'female', label: t('profile.genderFemale') },
    { key: 'other', label: t('profile.genderOther') },
    { key: 'prefer_not_to_say', label: t('profile.genderPreferNotToSay') },
  ], [t]);

  const validatePersonalDetails = () => {
    const errors: Record<string, string> = {};
    if (!form.fullname || !form.fullname.trim()) {
      errors.fullname = 'Full name is required';
    } else if (form.fullname.trim().length < 2) {
      errors.fullname = 'Full name must be at least 2 characters';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email || !form.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!emailRegex.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    if (form.mobilenumber && form.mobilenumber.trim()) {
      const cleanPhone = form.mobilenumber.replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        errors.mobilenumber = 'Mobile number must be exactly 10 digits';
      }
    }

    if (form.dob) {
      const d = new Date(form.dob);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (isNaN(d.getTime())) {
        errors.dob = 'Please select a valid date';
      } else if (d > today) {
        errors.dob = 'Date of birth cannot be in the future';
      }
    }

    return errors;
  };

  const validateAddressDraft = () => {
    const errors: Record<string, string> = {};
    if (!addressDraft.label || !addressDraft.label.trim()) {
      errors.label = 'Label is required (e.g. Home, Work)';
    }
    if (!addressDraft.fullName || !addressDraft.fullName.trim()) {
      errors.fullName = 'Full name is required';
    } else if (addressDraft.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters';
    }
    const cleanPhone = (addressDraft.phone || '').replace(/\D/g, '');
    if (!cleanPhone) {
      errors.phone = 'Phone number is required';
    } else if (cleanPhone.length !== 10) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }
    if (!addressDraft.street || !addressDraft.street.trim()) {
      errors.street = 'Street address is required';
    } else if (addressDraft.street.trim().length < 5) {
      errors.street = 'Street address must be at least 5 characters';
    }
    if (!addressDraft.state || !addressDraft.state.trim()) {
      errors.state = 'Please select a state';
    }
    if (!addressDraft.city || !addressDraft.city.trim()) {
      errors.city = 'Please select a city';
    }
    const cleanPin = (addressDraft.pinCode || '').trim();
    if (!cleanPin) {
      errors.pinCode = 'Pin code is required';
    } else if (!/^\d{6}$/.test(cleanPin)) {
      errors.pinCode = 'Pin code must be exactly 6 digits';
    }
    return errors;
  };

  const isProfileDirty = () => {
    if (!initialForm) return false;
    if ((form.fullname || '').trim() !== (initialForm.fullname || '').trim()) return true;
    if ((form.email || '').trim().toLowerCase() !== (initialForm.email || '').trim().toLowerCase()) return true;
    const cleanPhone = (form.mobilenumber || '').replace(/\D/g, '');
    const initialPhone = (initialForm.mobilenumber || '').replace(/\D/g, '');
    if (cleanPhone !== initialPhone) return true;
    if ((form.dob || '') !== (initialForm.dob || '')) return true;
    if ((form.gender || '') !== (initialForm.gender || '')) return true;
    if ((form.avatar || '') !== (initialForm.avatar || '')) return true;

    // Check store fields if present
    if (JSON.stringify(form.profileData?.storeProfile || {}) !== JSON.stringify(initialForm.profileData?.storeProfile || {})) return true;
    if (JSON.stringify(form.profileData?.businessDetails || {}) !== JSON.stringify(initialForm.profileData?.businessDetails || {})) return true;
    if ((form.profileData?.upiId || '') !== (initialForm.profileData?.upiId || '')) return true;

    return false;
  };

  const saveProfile = async (nextForm?: typeof form): Promise<boolean> => {
    setSaving(true);
    let ok = false;
    try {
      const payload = nextForm || form;
      await authApi.updateProfile(payload);
      await updateUser({ ...payload, profileData: payload.profileData });
      setInitialForm(payload);
      setFeedbackModal({
        visible: true,
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile details and changes have been saved successfully.',
      });
      ok = true;
    } catch (error: any) {
      setFeedbackModal({
        visible: true,
        type: 'error',
        title: 'Update Failed',
        message: error.response?.data?.message || 'Unable to save profile details. Please try again.',
      });
    } finally {
      setSaving(false);
    }
    return ok;
  };

  const handleSaveProfileClicked = async (): Promise<boolean> => {
    if (!isProfileDirty()) {
      setFeedbackModal({
        visible: true,
        type: 'error',
        title: 'No Changes',
        message: 'No changes have been made to your profile details.',
      });
      return false;
    }

    const errors = validatePersonalDetails();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFeedbackModal({
        visible: true,
        type: 'error',
        title: 'Validation Error',
        message: 'Please fix the highlighted errors before saving.',
      });
      return false;
    }

    return saveProfile(form);
  };

  // Profile photo: picked from the gallery, kept small (auth-service accepts
  // request bodies up to 100 KB) and saved straight away, like the website.
  const handlePickAvatar = async () => {
    if (avatarUploading) return;
    try {
      const res = await launchImageLibrary({
        mediaType: 'photo',
        includeBase64: true,
        maxWidth: 320,
        maxHeight: 320,
        quality: 0.6,
        selectionLimit: 1,
      });
      if (res.didCancel) return;
      const asset = res.assets?.[0];
      if (res.errorCode || !asset?.base64) {
        throw new Error(res.errorMessage || 'Could not read the selected image.');
      }
      const avatar = `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`;
      if (avatar.length > 90000) {
        setFeedbackModal({
          visible: true,
          type: 'error',
          title: 'Image Too Large',
          message: 'Please choose a smaller photo.',
        });
        return;
      }
      setAvatarUploading(true);
      const effectiveStoreId = storeInfo?._id || dashboardStore?._id || null;
      if (effectiveStoreId && asset.uri) {
        const fd = new FormData();
        const uri = Platform.OS === 'android' ? asset.uri : asset.uri.replace('file://', '');
        const type = asset.type || 'image/jpeg';
        const name =
          asset.fileName ||
          `store_logo_${Date.now()}.${type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg'}`;
        fd.append('logo', { uri, type, name } as any);
        const storeRes = await storeApi.update(effectiveStoreId, fd);
        const updatedLogo = storeRes.data?.data?.logo || null;
        if (updatedLogo) {
          setStoreInfo({ _id: effectiveStoreId, logo: updatedLogo });
        }
        refreshDashboard?.();
      }
      await authApi.updateProfile({ avatar });
      await updateUser({ avatar } as any);
      setForm(prev => ({ ...prev, avatar }));
      setInitialForm(prev => (prev ? { ...prev, avatar } : prev));
      setFeedbackModal({
        visible: true,
        type: 'success',
        title: 'Photo Updated',
        message: effectiveStoreId
          ? 'Your profile photo and store logo have been updated.'
          : 'Your profile photo has been updated.',
      });
    } catch (error: any) {
      setFeedbackModal({
        visible: true,
        type: 'error',
        title: 'Upload Failed',
        message: error?.response?.data?.message || error?.message || 'Unable to update your photo. Please try again.',
      });
    } finally {
      setAvatarUploading(false);
    }
  };

  // Closing the editor without saving puts the personal details back
  const closeEditProfile = () => {
    if (initialForm) {
      setForm(prev => ({
        ...prev,
        fullname: initialForm.fullname,
        mobilenumber: initialForm.mobilenumber,
        dob: initialForm.dob,
        gender: initialForm.gender,
        avatar: initialForm.avatar,
      }));
    }
    setFieldErrors({});
    setShowDobPicker(false);
    setEditOpen(false);
  };

  const handleEditProfileSave = async () => {
    const ok = await handleSaveProfileClicked();
    if (ok) setEditOpen(false);
  };

  const handlePasswordChange = async () => {
    if (security.newPassword !== security.confirmPassword) {
      setFeedbackModal({
        visible: true,
        type: 'error',
        title: 'Password Mismatch',
        message: 'New password and confirm password do not match.',
      });
      return;
    }
    try {
      const pwRes = await authApi.changePassword(
        security.currentPassword,
        security.newPassword,
      );
      // Other sessions were revoked server-side; keep this device signed in
      // with the rotated token returned by the API.
      const rotated = pwRes?.data?.data?.token;
      if (rotated && user) await login(user, rotated);
      setFeedbackModal({
        visible: true,
        type: 'success',
        title: 'Password Updated',
        message: 'Your account password has been changed securely.',
      });
      setSecurity({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error: any) {
      setFeedbackModal({
        visible: true,
        type: 'error',
        title: 'Password Change Failed',
        message: error.response?.data?.message || 'Unable to change password.',
      });
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
          <View style={styles.guestContainer}>
            <View style={styles.guestAvatar}>
              <User size={42} color={CustomerColors.primary} />
            </View>
            <Text style={styles.guestTitle}>{t('common.appName') ? `Welcome to ${t('common.appName')}` : 'Welcome to REmise'}</Text>
            <Text style={styles.guestSubtitle}>
              {t('profile.guestSubtitle') || 'Sign in to view your orders, private offers, saved addresses, and manage your account.'}
            </Text>
            <TouchableOpacity
              style={styles.guestLoginActionBtn}
              onPress={() => navigation.navigate('LoginRegister')}
              activeOpacity={0.85}
            >
              <LogIn size={18} color="#FFFFFF" />
              <Text style={styles.guestLoginActionBtnText}>{t('common.loginRegister')}</Text>
            </TouchableOpacity>
          </View>

          {/* Quick shortcuts for guest */}
          <View style={[styles.quickMenuCard, { marginTop: Spacing.md }]}>
            <TouchableOpacity
              style={styles.quickMenuItem}
              onPress={() => navigation.navigate('MyOffers')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#431407' : '#FFF7ED' }]}>
                <Tag size={18} color="#EA580C" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.quickMenuTitle}>{t('profile.quickOffersTitle')}</Text>
                  <View style={[styles.privateOfferBadge, isDark && { backgroundColor: '#78350F' }]}>
                    <Text style={[styles.privateOfferBadgeText, isDark && { color: '#FDE68A' }]}>{t('offers.privateOffers') || 'Private Deals'}</Text>
                  </View>
                </View>
                <Text style={styles.quickMenuSub}>{t('profile.quickOffersSub')}</Text>
              </View>
              <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
            </TouchableOpacity>

            <View style={styles.quickMenuDivider} />

            <TouchableOpacity
              style={styles.quickMenuItem}
              onPress={() => navigation.navigate('Settings')}
              activeOpacity={0.7}
            >
              <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' }]}>
                <SettingsIcon size={18} color={isDark ? '#9CA3AF' : '#4B5563'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickMenuTitle}>{t('profile.quickSettingsTitle')}</Text>
                <Text style={styles.quickMenuSub}>{t('profile.quickSettingsSub')}</Text>
              </View>
              <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{
          padding: Spacing.lg,
          paddingBottom: Spacing.xxl,
        }}
      >
        <View style={styles.headerRow}>
          <Text style={styles.heading}>{t('profile.myProfileTitle')}</Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileTopRow}>
            <View>
              <View style={styles.avatarMd}>
                {(() => {
                  const storeLogoUri = resolveImageUrl(storeInfo?.logo ?? dashboardStore?.logo);
                  const displayUri =
                    storeLogoUri || (/^(https?:|data:image)/i.test(form.avatar || '') ? form.avatar : undefined);
                  return displayUri ? (
                    <Image source={{ uri: displayUri }} style={styles.avatarMdImg} />
                  ) : (
                    <Text style={styles.avatarMdText}>
                      {(form.fullname || user?.email || 'U')
                        .slice(0, 2)
                        .toUpperCase()}
                    </Text>
                  );
                })()}
              </View>
              <TouchableOpacity
                style={styles.avatarEditBtn}
                onPress={handlePickAvatar}
                disabled={avatarUploading}
                activeOpacity={0.8}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel="Change profile photo"
              >
                {avatarUploading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Camera size={13} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName} numberOfLines={1}>
                {form.fullname || 'Your Name'}
              </Text>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {user?.email}
              </Text>
              <View style={styles.profileMetaRow}>
                <View style={[styles.verifiedPill, { marginTop: 0 }]}>
                  <CheckCircle size={10} color={CustomerColors.success} />
                  <Text style={styles.verifiedPillText}>
                    {user?.isEmailVerified === false
                      ? t('profile.verifyEmailPrompt')
                      : t('profile.verifiedBadge')}
                  </Text>
                </View>
                {defaultCity ? (
                  <>
                    <Text style={styles.profileMetaText}>•</Text>
                    <MapPin size={11} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
                    <Text style={styles.profileMetaText} numberOfLines={1}>
                      {translateCity(defaultCity, language)}
                    </Text>
                  </>
                ) : null}
              </View>
            </View>
          </View>
          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={() => setEditOpen(true)}
            activeOpacity={0.85}
          >
            <Pencil size={15} color="#FFFFFF" />
            <Text style={styles.editProfileBtnText}>
              {tr('profile.editProfileBtn', 'Edit Profile')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Quick Actions / Shortcuts (matches web UserAvatarMenu) ── */}
        <Text style={styles.groupHeading}>{tr('profile.groupActivity', 'My Activity')}</Text>
        <View style={styles.quickMenuCard}>
          {!(
            user?.role === 'whole_saler' ||
            user?.role === 'wholesaler' ||
            user?.role === 'home_business'
          ) && (
            <>
              <TouchableOpacity
                style={styles.quickMenuItem}
                onPress={() => navigation.navigate('MyOffers')}
                activeOpacity={0.7}
              >
                <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#431407' : '#FFF7ED' }]}>
                  <Tag size={18} color="#EA580C" />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.quickMenuTitle}>{t('profile.quickOffersTitle')}</Text>
                    <View style={[styles.privateOfferBadge, isDark && { backgroundColor: '#78350F' }]}>
                      <Text style={[styles.privateOfferBadgeText, isDark && { color: '#FDE68A' }]}>{t('offers.privateOffers') || 'Private Deals'}</Text>
                    </View>
                  </View>
                  <Text style={styles.quickMenuSub}>{t('profile.quickOffersSub')}</Text>
                </View>
                <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
              </TouchableOpacity>

              <View style={styles.quickMenuDivider} />
            </>
          )}

          {!(user?.role === 'home_business' || user?.role === 'whole_saler' || user?.role === 'wholesaler') && (
            <>
              <TouchableOpacity
                style={styles.quickMenuItem}
                onPress={() => navigation.navigate('Orders')}
                activeOpacity={0.7}
              >
                <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#172554' : '#EFF6FF' }]}>
                  <Package size={18} color="#2563EB" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.quickMenuTitle}>{t('profile.quickOrdersTitle')}</Text>
                  <Text style={styles.quickMenuSub}>{t('profile.quickOrdersSub')}</Text>
                </View>
                <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
              </TouchableOpacity>

              {user?.role !== 'store_owner' && (
                <View style={styles.quickMenuDivider} />
              )}
            </>
          )}

          {user?.role !== 'store_owner' && (
          <TouchableOpacity
            style={styles.quickMenuItem}
            onPress={() => navigation.navigate('MyCredit')}
            activeOpacity={0.7}
          >
            <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#3B0764' : '#F5F3FF' }]}>
              <CreditCard size={18} color="#7C3AED" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.quickMenuTitle}>{cr.myStoreCredit}</Text>
              <Text style={styles.quickMenuSub}>{cr.myStoreCreditSubtitle}</Text>
            </View>
            <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
          </TouchableOpacity>
          )}

        </View>

        {/* ── Account: addresses, security, store ── */}
        <Text style={styles.groupHeading}>{tr('profile.groupAccount', 'Account')}</Text>
        <View style={styles.quickMenuCard}>
          <TouchableOpacity
            style={styles.quickMenuItem}
            onPress={() => setOpenSection('addresses')}
            activeOpacity={0.7}
          >
            <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#042F2E' : '#F0FDFA' }]}>
              <MapPin size={18} color="#0D9488" />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.quickMenuTitle}>{t('profile.addressesTab')}</Text>
                {savedAddresses.length > 0 && (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>{savedAddresses.length}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.quickMenuSub}>{tr('profile.quickAddressesSub', 'Saved delivery addresses, including ones from your orders')}</Text>
            </View>
            <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.quickMenuDivider} />

          <TouchableOpacity
            style={styles.quickMenuItem}
            onPress={() => setOpenSection('security')}
            activeOpacity={0.7}
          >
            <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#450A0A' : '#FEF2F2' }]}>
              <Shield size={18} color="#DC2626" />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.quickMenuTitle}>{t('profile.securityTab')}</Text>
              </View>
              <Text style={styles.quickMenuSub}>{tr('profile.quickSecuritySub', 'Change password and sign out of all devices')}</Text>
            </View>
            <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.groupHeading}>{tr('profile.groupPreferences', 'Preferences')}</Text>
        <View style={styles.quickMenuCard}>
          <TouchableOpacity
            style={styles.quickMenuItem}
            onPress={() => navigation.navigate('Settings', { initialTab: 'preferences', single: true })}
            activeOpacity={0.7}
          >
            <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#1F2937' : '#F3F4F6' }]}>
              <SlidersHorizontal size={18} color={isDark ? '#9CA3AF' : '#4B5563'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.quickMenuTitle}>{t('profile.preferencesTab') || 'Preferences'}</Text>
              <Text style={styles.quickMenuSub}>{tr('profile.quickPreferencesSub', 'Dark mode, language, currency and newsletter')}</Text>
            </View>
            <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.quickMenuDivider} />

          <TouchableOpacity
            style={styles.quickMenuItem}
            onPress={() => navigation.navigate('Settings', { initialTab: 'notifications', single: true })}
            activeOpacity={0.7}
          >
            <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? '#082F49' : '#F0F9FF' }]}>
              <Bell size={18} color="#0284C7" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.quickMenuTitle}>{t('profile.notificationsTab') || 'Notifications'}</Text>
              <Text style={styles.quickMenuSub}>{tr('profile.quickNotificationsSub', 'Choose which updates you receive')}</Text>
            </View>
            <ChevronRight size={16} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.quickMenuCard}>
          <TouchableOpacity
            style={styles.quickMenuItem}
            onPress={() => setLogoutModalOpen(true)}
            activeOpacity={0.7}
          >
            <View style={[styles.quickMenuIcon, { backgroundColor: isDark ? 'rgba(255, 0, 0, 0.15)' : '#FFF5F5' }]}>
              <LogOut size={18} color={CustomerColors.primary} />
            </View>
            <Text style={[styles.quickMenuTitle, { flex: 1, color: CustomerColors.primary }]}>
              {t('common.signOut')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Addresses / Security / Store: full pages over the profile ── */}
      <Modal
        visible={openSection !== null}
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setOpenSection(null)}
      >
        <KeyboardAvoidingView
          style={styles.pageContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.pageHeader, { paddingTop: deviceTopInset }]}>
            <TouchableOpacity
              style={styles.pageBackBtn}
              onPress={() => setOpenSection(null)}
              accessibilityLabel="Back"
            >
              <ArrowLeft size={20} color={isDark ? '#F9FAFB' : CustomerColors.black} />
            </TouchableOpacity>
            <Text style={styles.pageTitle} numberOfLines={1}>
              {openSection ? sectionTitles[openSection] : ''}
            </Text>
          </View>
          <ScrollView
            contentContainerStyle={{ padding: Spacing.lg, paddingBottom: deviceBottomInset + Spacing.xxl }}
            keyboardShouldPersistTaps="handled"
          >
            {openSection === 'addresses' && (
          <View style={styles.cardSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>{t('profile.savedAddressesTitle')}</Text>
              <TouchableOpacity
                style={styles.smallActionBtn}
                onPress={() => {
                  setAddressDraft({
                    id: `${Date.now()}`,
                    label: 'Home',
                    fullName: '',
                    phone: '',
                    street: '',
                    city: '',
                    state: '',
                    pinCode: '',
                    isDefault: true,
                  });
                  setAddressErrors({});
                  setAddressEditorOpen(true);
                }}
              >
                <Plus size={14} color="#fff" />
              </TouchableOpacity>
            </View>
            {addressEditorOpen && (
              <View style={{ marginTop: Spacing.md }}>
                <TextInput
                  style={[styles.input, addressErrors.label && styles.inputError]}
                  value={addressDraft.label}
                  placeholder={`${t('profile.labelLabel')} (e.g. Home, Work)`}
                  placeholderTextColor="#9CA3AF"
                  onChangeText={value => {
                    setAddressDraft(prev => ({ ...prev, label: value }));
                    if (addressErrors.label) setAddressErrors(prev => ({ ...prev, label: '' }));
                  }}
                />
                {addressErrors.label ? (
                  <Text style={styles.errorText}>{addressErrors.label}</Text>
                ) : null}

                <TextInput
                  style={[styles.input, addressErrors.fullName && styles.inputError]}
                  value={addressDraft.fullName}
                  placeholder={t('profile.fullNameLabel')}
                  placeholderTextColor="#9CA3AF"
                  onChangeText={value => {
                    setAddressDraft(prev => ({ ...prev, fullName: value }));
                    if (addressErrors.fullName) setAddressErrors(prev => ({ ...prev, fullName: '' }));
                  }}
                />
                {addressErrors.fullName ? (
                  <Text style={styles.errorText}>{addressErrors.fullName}</Text>
                ) : null}

                <TextInput
                  style={[styles.input, addressErrors.phone && styles.inputError]}
                  value={addressDraft.phone}
                  placeholder={t('profile.phoneLabel')}
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  onChangeText={value => {
                    setAddressDraft(prev => ({ ...prev, phone: value }));
                    if (addressErrors.phone) setAddressErrors(prev => ({ ...prev, phone: '' }));
                  }}
                />
                {addressErrors.phone ? (
                  <Text style={styles.errorText}>{addressErrors.phone}</Text>
                ) : null}

                <TextInput
                  style={[styles.input, addressErrors.street && styles.inputError]}
                  value={addressDraft.street}
                  placeholder={t('profile.streetLabel')}
                  placeholderTextColor="#9CA3AF"
                  onChangeText={value => {
                    setAddressDraft(prev => ({ ...prev, street: value }));
                    if (addressErrors.street) setAddressErrors(prev => ({ ...prev, street: '' }));
                  }}
                />
                {addressErrors.street ? (
                  <Text style={styles.errorText}>{addressErrors.street}</Text>
                ) : null}

                <LocationSelectField
                  label={t('profile.stateLabel')}
                  value={addressDraft.state}
                  placeholder={t('profile.selectStatePlaceholder')}
                  options={stateOptions}
                  onSelect={handleDraftStateSelect}
                />
                {addressErrors.state ? (
                  <Text style={styles.errorText}>{addressErrors.state}</Text>
                ) : null}

                <LocationSelectField
                  label={t('profile.cityLabel')}
                  value={addressDraft.city}
                  placeholder={
                    addressDraft.state ? t('profile.selectCityPlaceholder') : 'Select a state first'
                  }
                  options={draftCityOptions}
                  disabled={!addressDraft.state}
                  onSelect={handleDraftCitySelect}
                />
                {addressErrors.city ? (
                  <Text style={styles.errorText}>{addressErrors.city}</Text>
                ) : null}

                <TextInput
                  style={[styles.input, addressErrors.pinCode && styles.inputError]}
                  value={addressDraft.pinCode}
                  placeholder={t('profile.pinCodeLabel')}
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  maxLength={6}
                  onChangeText={value => {
                    setAddressDraft(prev => ({ ...prev, pinCode: value.replace(/\D/g, '').slice(0, 6) }));
                    if (addressErrors.pinCode) setAddressErrors(prev => ({ ...prev, pinCode: '' }));
                  }}
                />
                {addressErrors.pinCode ? (
                  <Text style={styles.errorText}>{addressErrors.pinCode}</Text>
                ) : null}

                <View style={styles.inlineRow}>
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => {
                      setAddressEditorOpen(false);
                      setAddressErrors({});
                    }}
                  >
                    <Text style={styles.secondaryBtnText}>{t('common.cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveBtn}
                    onPress={() => {
                      const errors = validateAddressDraft();
                      setAddressErrors(errors);
                      if (Object.keys(errors).length > 0) {
                        setFeedbackModal({
                          visible: true,
                          type: 'error',
                          title: 'Invalid Address',
                          message: 'Please fill in all address fields correctly.',
                        });
                        return;
                      }
                      setAddressErrors({});

                      const addresses = [...(form.profileData.addresses || [])];
                      const nextAddress: Address = {
                        ...addressDraft,
                        label: addressDraft.label.trim(),
                        fullName: addressDraft.fullName.trim(),
                        phone: addressDraft.phone.replace(/\D/g, ''),
                        street: addressDraft.street.trim(),
                        pinCode: addressDraft.pinCode.trim(),
                      };
                      const index = addresses.findIndex(
                        (item: Address) => item.id === nextAddress.id,
                      );
                      if (index >= 0) addresses[index] = nextAddress;
                      else addresses.push(nextAddress);
                      if (!addresses.some((item: Address) => item.isDefault)) {
                        nextAddress.isDefault = true;
                      }
                      const nextProfileData = {
                        ...form.profileData,
                        addresses,
                      };
                      const nextFormState = { ...form, profileData: nextProfileData };
                      setForm(nextFormState);
                      saveProfile(nextFormState);
                      setAddressEditorOpen(false);
                      setAddressDraft({
                        id: `${Date.now()}`,
                        label: 'Home',
                        fullName: '',
                        phone: '',
                        street: '',
                        city: '',
                        state: '',
                        pinCode: '',
                        isDefault: true,
                      });
                      setDraftCities([]);
                    }}
                  >
                    <Text style={styles.saveBtnText}>{t('common.save')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            {!addressEditorOpen && savedAddresses.length === 0 && (
              <Text style={styles.addressText}>
                {tr('profile.noSavedAddresses', 'No saved addresses yet. Tap + to add one.')}
              </Text>
            )}
            {(form.profileData.addresses || []).map((item: Address) => (
              <View key={item.id} style={styles.addressCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addressTitle}>{item.label}</Text>
                  <Text style={styles.addressText}>
                    {item.fullName} · {item.phone}
                  </Text>
                  <Text style={styles.addressText}>
                    {[item.street, item.apartment].filter(Boolean).join(', ')}, {translateCity(item.city, language)}, {translateState(item.state, language)} - {item.pinCode}
                  </Text>
                </View>
                <View style={styles.inlineRow}>
                  {!item.isDefault && (
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => {
                        const addresses = (
                          form.profileData.addresses || []
                        ).map((entry: Address) => ({
                          ...entry,
                          isDefault: entry.id === item.id,
                        }));
                        const nextProfileData = {
                          ...form.profileData,
                          addresses,
                        };
                        setForm(prev => ({
                          ...prev,
                          profileData: nextProfileData,
                        }));
                        saveProfile({ ...form, profileData: nextProfileData });
                      }}
                    >
                      <Text style={styles.secondaryBtnText}>{t('profile.setDefaultBtn')}</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => {
                      setAddressDraft(item);
                      setAddressEditorOpen(true);
                    }}
                  >
                    <Text style={styles.secondaryBtnText}>{t('common.edit')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => {
                      const addresses = (
                        form.profileData.addresses || []
                      ).filter((entry: Address) => entry.id !== item.id);
                      const nextProfileData = {
                        ...form.profileData,
                        addresses,
                        ...(item.id === 'store-address' ? { storeAddressRemoved: true } : {}),
                        removedAddressKeys: Array.from(
                          new Set([...(form.profileData.removedAddressKeys || []), addrKey(item)]),
                        ),
                      };
                      setForm(prev => ({
                        ...prev,
                        profileData: nextProfileData,
                      }));
                      saveProfile({ ...form, profileData: nextProfileData });
                    }}
                  >
                    <Text style={styles.secondaryBtnText}>{t('common.delete')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
            )}
            {openSection === 'security' && (
          <View style={styles.cardSection}>
            <Text style={styles.sectionTitle}>{t('profile.securityTitle')}</Text>
            {[
              { key: 'current', label: t('profile.currentPasswordLabel') },
              { key: 'new', label: t('profile.newPasswordLabel') },
              { key: 'confirm', label: t('profile.confirmPasswordLabel') },
            ].map(item => (
              <View key={item.key} style={{ marginBottom: Spacing.sm }}>
                <Text style={styles.label}>{item.label}</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    secureTextEntry={
                      !showPassword[item.key as 'current' | 'new' | 'confirm']
                    }
                    style={[styles.input, { flex: 1, marginBottom: 0 }]}
                    placeholder={item.label}
                    placeholderTextColor="#9CA3AF"
                    value={
                      item.key === 'current'
                        ? security.currentPassword
                        : item.key === 'new'
                        ? security.newPassword
                        : security.confirmPassword
                    }
                    onChangeText={value =>
                      setSecurity(prev => ({
                        ...prev,
                        [item.key === 'current'
                          ? 'currentPassword'
                          : item.key === 'new'
                          ? 'newPassword'
                          : 'confirmPassword']: value,
                      }))
                    }
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() =>
                      setShowPassword(prev => ({
                        ...prev,
                        [item.key as 'current' | 'new' | 'confirm']:
                          !prev[item.key as 'current' | 'new' | 'confirm'],
                      }))
                    }
                  >
                    {showPassword[item.key as 'current' | 'new' | 'confirm'] ? (
                      <EyeOff size={16} color={CustomerColors.textSecondary} />
                    ) : (
                      <Eye size={16} color={CustomerColors.textSecondary} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ))}
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handlePasswordChange}
            >
              <Text style={styles.saveBtnText}>{t('profile.updatePasswordBtn')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.saveBtn,
                {
                  backgroundColor: isDark ? 'rgba(255, 0, 0, 0.15)' : '#FFF5F5',
                  marginTop: Spacing.md,
                  borderWidth: 1,
                  borderColor: isDark ? 'rgba(255, 0, 0, 0.3)' : '#FFD0D0',
                },
              ]}
              onPress={() => setLogoutModalOpen(true)}
            >
              <LogOut size={15} color={CustomerColors.primary} />
              <Text
                style={[styles.saveBtnText, { color: CustomerColors.primary }]}
              >
                {t('profile.logoutAllDevicesBtn')}
              </Text>
            </TouchableOpacity>
          </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Edit Profile: bottom sheet ── */}
      <Modal
        visible={editOpen}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={closeEditProfile}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={styles.modalBackdrop} onPress={closeEditProfile}>
            <Pressable
              style={[styles.editSheet, { paddingBottom: deviceBottomInset + Spacing.md }]}
              onPress={() => {}}
            >
              <View style={[styles.modalHandle, { alignSelf: 'center', marginBottom: Spacing.md }]} />
              <View style={styles.editSheetHeader}>
                <Text style={styles.editSheetTitle}>
                  {tr('profile.editProfileBtn', 'Edit Profile')}
                </Text>
                <TouchableOpacity onPress={closeEditProfile} accessibilityLabel="Close">
                  <X size={20} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
                </TouchableOpacity>
              </View>
              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View>
            <Text style={styles.sectionTitle}>{t('profile.personalDetailsTitle')}</Text>
            <TextInput
              style={[styles.input, fieldErrors.fullname && styles.inputError]}
              value={form.fullname}
              placeholder={t('profile.fullNameLabel')}
              placeholderTextColor="#9CA3AF"
              onChangeText={value => {
                setForm(prev => ({ ...prev, fullname: value }));
                if (fieldErrors.fullname) setFieldErrors(prev => ({ ...prev, fullname: '' }));
              }}
            />
            {fieldErrors.fullname ? (
              <Text style={styles.errorText}>{fieldErrors.fullname}</Text>
            ) : null}

            <TextInput
              style={[styles.input, fieldErrors.email && styles.inputError, { opacity: 0.7 }]}
              value={form.email}
              editable={false}
              placeholder={t('profile.emailLabel')}
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              onChangeText={value => {
                setForm(prev => ({ ...prev, email: value }));
                if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
              }}
            />
            {fieldErrors.email ? (
              <Text style={styles.errorText}>{fieldErrors.email}</Text>
            ) : null}

            <TextInput
              style={[styles.input, fieldErrors.mobilenumber && styles.inputError, initialForm?.mobilenumber ? { opacity: 0.7 } : null]}
              value={form.mobilenumber}
              editable={!initialForm?.mobilenumber}
              placeholder={t('profile.mobileNumberLabel')}
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              onChangeText={value => {
                setForm(prev => ({ ...prev, mobilenumber: value }));
                if (fieldErrors.mobilenumber) setFieldErrors(prev => ({ ...prev, mobilenumber: '' }));
              }}
            />
            {fieldErrors.mobilenumber ? (
              <Text style={styles.errorText}>{fieldErrors.mobilenumber}</Text>
            ) : null}
            {initialForm?.mobilenumber ? (
              <TouchableOpacity onPress={() => setChangeContactOpen(true)} style={{ alignSelf: 'flex-start', marginTop: -4, marginBottom: 10 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: isDark ? '#2DD4BF' : CustomerColors.teal700 }}>
                  {getContactChangeTranslations(language).changeMobileButton}
                </Text>
              </TouchableOpacity>
            ) : null}

            {/* Date of birth — calendar picker */}
            <TouchableOpacity
              style={[styles.input, styles.dobInput, fieldErrors.dob && styles.inputError]}
              onPress={() => setShowDobPicker(true)}
            >
              <Text style={form.dob ? styles.dobValue : styles.dobPlaceholder}>
                {form.dob ? formatDob(form.dob) : t('profile.dobLabel')}
              </Text>
              <Calendar size={16} color={isDark ? '#F9FAFB' : CustomerColors.textSecondary} />
            </TouchableOpacity>
            {fieldErrors.dob ? (
              <Text style={styles.errorText}>{fieldErrors.dob}</Text>
            ) : null}

            {showDobPicker && (
              <DateTimePicker
                value={
                  form.dob && !isNaN(new Date(form.dob).getTime())
                    ? new Date(form.dob)
                    : new Date(2000, 0, 1)
                }
                mode="date"
                display="default"
                maximumDate={new Date()}
                onChange={(event, selectedDate) => {
                  setShowDobPicker(false);
                  if (event.type === 'set' && selectedDate) {
                    const iso = selectedDate.toISOString().slice(0, 10); // YYYY-MM-DD
                    setForm(prev => ({ ...prev, dob: iso }));
                    if (fieldErrors.dob) setFieldErrors(prev => ({ ...prev, dob: '' }));
                  }
                }}
              />
            )}

            {/* Gender — select field */}
            <TouchableOpacity
              style={[styles.input, styles.dobInput]}
              onPress={() => setShowGenderModal(true)}
            >
              <Text style={form.gender ? styles.dobValue : styles.dobPlaceholder}>
                {genderOptions.find(g => g.key === form.gender)?.label || form.gender || t('profile.genderLabel')}
              </Text>
              <ChevronDown size={16} color={isDark ? '#F9FAFB' : CustomerColors.textSecondary} />
            </TouchableOpacity>

            <Modal
              visible={showGenderModal}
              transparent
              animationType="fade"
              onRequestClose={() => setShowGenderModal(false)}
            >
              <TouchableOpacity
                style={styles.genderModalOverlay}
                activeOpacity={1}
                onPress={() => setShowGenderModal(false)}
              >
                <View style={styles.genderModalSheet} onStartShouldSetResponder={() => true}>
                  <View style={styles.genderModalHeader}>
                    <Text style={styles.genderModalTitle}>{t('profile.selectGenderPlaceholder')}</Text>
                    <TouchableOpacity onPress={() => setShowGenderModal(false)}>
                      <X size={20} color={isDark ? '#9CA3AF' : CustomerColors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                  <View>
                    {genderOptions.map(item => (
                      <TouchableOpacity
                        key={item.key}
                        style={styles.genderModalItem}
                        onPress={() => {
                          setForm(prev => ({ ...prev, gender: item.key }));
                          setShowGenderModal(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.genderModalItemText,
                            item.key === form.gender && styles.genderModalItemTextActive,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </TouchableOpacity>
            </Modal>
            <View style={[styles.inlineRow, { justifyContent: 'flex-end', marginTop: Spacing.sm }]}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }]}
                onPress={closeEditProfile}
              >
                <Text style={styles.secondaryBtnText}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleEditProfileSave}
                disabled={saving}
                activeOpacity={0.8}
              >
                <Save size={15} color="#fff" />
                <Text style={styles.saveBtnText}>
                  {saving ? t('profile.savingBtn') : t('common.save')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Change mobile number + email (OTP-verified) ─────────────── */}
      <ChangeContactModal
        visible={changeContactOpen}
        onClose={() => setChangeContactOpen(false)}
        currentEmail={initialForm?.email || user?.email || ''}
        currentMobile={initialForm?.mobilenumber || ''}
        usesGoogleSignIn={Boolean((user as any)?.googleId)}
        onSessionExpired={async () => {
          setChangeContactOpen(false);
          await logout();
          try {
            let rootNav: any = navigation;
            while (rootNav?.getParent && rootNav.getParent()) {
              rootNav = rootNav.getParent();
            }
            rootNav?.reset?.({ index: 0, routes: [{ name: 'RoleGate' }] });
          } catch {}
        }}
        onChanged={async (result) => {
          setChangeContactOpen(false);
          const ccTr = getContactChangeTranslations(language);
          // Every session was revoked server-side — sign out here too.
          await logout();
          Alert.alert(
            ccTr.successTitle,
            result.passwordSet ? ccTr.successPasswordMessage : ccTr.successMessage,
          );
          try {
            let rootNav: any = navigation;
            while (rootNav?.getParent && rootNav.getParent()) {
              rootNav = rootNav.getParent();
            }
            rootNav?.reset?.({ index: 0, routes: [{ name: 'RoleGate' }] });
          } catch {}
        }}
      />

      {/* ── Custom Logout Confirmation Modal ─────────────────────────── */}
      <Modal
        visible={logoutModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setLogoutModalOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setLogoutModalOpen(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            {/* Handle bar */}
            <View style={styles.modalHandle} />

            {/* Icon */}
            <View style={styles.modalIconWrap}>
              <LogOut size={28} color={CustomerColors.primary} />
            </View>

            {/* Text */}
            <Text style={styles.modalTitle}>Log out?</Text>
            <Text style={styles.modalSubtitle}>
              You'll need to sign in again to access your account and orders.
            </Text>

            {/* Buttons */}
            <TouchableOpacity
              style={styles.modalConfirmBtn}
              onPress={async () => {
                setLogoutModalOpen(false);
                try {
                  await authApi.logoutAll();
                } catch {
                  // non-fatal
                }
                await logout();
                // Reset root navigation to RoleGate (identical to other roles signout process)
                try {
                  let rootNav: any = navigation;
                  while (rootNav?.getParent && rootNav.getParent()) {
                    rootNav = rootNav.getParent();
                  }
                  rootNav?.reset?.({
                    index: 0,
                    routes: [{ name: 'RoleGate' }],
                  });
                } catch {
                  try {
                    navigation.navigate('Home');
                  } catch {}
                }
              }}
            >
              <LogOut size={16} color="#FFFFFF" />
              <Text style={styles.modalConfirmBtnText}>{t('common.signOut')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setLogoutModalOpen(false)}
            >
              <Text style={styles.modalCancelBtnText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Beautiful Profile Feedback / Alert Modal ────────────────── */}
      <Modal
        visible={feedbackModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setFeedbackModal(prev => ({ ...prev, visible: false }))}
      >
        <Pressable
          style={styles.feedbackModalBackdrop}
          onPress={() => setFeedbackModal(prev => ({ ...prev, visible: false }))}
        >
          <Pressable style={styles.feedbackCard} onPress={(e) => e.stopPropagation?.()}>
            <View
              style={[
                styles.feedbackIconWrap,
                feedbackModal.type === 'success'
                  ? styles.feedbackSuccessIconWrap
                  : styles.feedbackErrorIconWrap,
              ]}
            >
              {feedbackModal.type === 'success' ? (
                <CheckCircle size={32} color="#16A34A" />
              ) : (
                <AlertCircle size={32} color="#DC2626" />
              )}
            </View>

            <Text style={styles.feedbackTitle}>{feedbackModal.title}</Text>
            <Text style={styles.feedbackSubtitle}>{feedbackModal.message}</Text>

            <TouchableOpacity
              style={[
                styles.feedbackActionBtn,
                feedbackModal.type === 'success'
                  ? { backgroundColor: CustomerColors.primary }
                  : { backgroundColor: '#DC2626' },
              ]}
              onPress={() => setFeedbackModal(prev => ({ ...prev, visible: false }))}
              activeOpacity={0.85}
            >
              <Text style={styles.feedbackActionBtnText}>OK</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    heading: {
      fontSize: FontSizes.xl,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    notifBtn: {
      padding: 8,
      borderRadius: BorderRadius.md,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#FFFFFF',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : CustomerColors.steelBorder,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    notifBadge: {
      position: 'absolute',
      top: -3,
      right: -3,
      minWidth: 16,
      height: 16,
      borderRadius: 8,
      paddingHorizontal: 3,
      backgroundColor: CustomerColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    notifBadgeText: {
      color: '#FFFFFF',
      fontSize: 9,
      fontWeight: '800',
    },
    saveBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
      backgroundColor: CustomerColors.primary,
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
    },
    saveBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSizes.sm },
    secondaryBtn: {
      backgroundColor: isDark ? '#1F2937' : CustomerColors.white,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
      borderWidth: 1,
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
    },
    secondaryBtnText: {
      color: isDark ? '#D1D5DB' : CustomerColors.textSecondary,
      fontWeight: '700',
      fontSize: FontSizes.xs,
    },
    profileCard: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: 20,
      padding: Spacing.md,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
      marginBottom: Spacing.md,
    },
    profileTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    avatarMd: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: CustomerColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatarMdImg: { width: '100%', height: '100%' },
    avatarMdText: { color: '#fff', fontWeight: '800', fontSize: FontSizes.lg },
    avatarEditBtn: {
      position: 'absolute',
      right: -4,
      bottom: -2,
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: CustomerColors.teal600,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: isDark ? '#111827' : '#FFFFFF',
    },
    profileInfo: { flex: 1, minWidth: 0 },
    profileName: {
      fontSize: FontSizes.lg,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    profileEmail: {
      marginTop: 2,
      fontSize: FontSizes.sm,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
    },
    profileMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 6,
    },
    profileMetaText: {
      fontSize: FontSizes.xs,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
    },
    editProfileBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      gap: 8,
      marginTop: Spacing.md,
      backgroundColor: CustomerColors.primary,
      paddingHorizontal: 22,
      paddingVertical: 9,
      borderRadius: BorderRadius.pill,
    },
    editProfileBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: FontSizes.sm },
    pageContainer: {
      flex: 1,
      backgroundColor: isDark ? '#0a0f1d' : CustomerColors.bg,
    },
    pageContainerShared: {
      backgroundColor: isDark ? '#0B0F19' : '#F6F9FA',
    },
    pageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      paddingHorizontal: Spacing.xs,
      minHeight: 56,
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: isDark ? '#1F2937' : '#E5E7EB',
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0 : 0.08,
      shadowRadius: 3,
    },
    pageBackBtn: { padding: 12, borderRadius: BorderRadius.pill },
    pageTitle: {
      flex: 1,
      fontSize: 20,
      fontWeight: '700',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    editSheet: {
      backgroundColor: isDark ? '#111827' : '#FFFFFF',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      maxHeight: '90%',
    },
    editSheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: Spacing.sm,
    },
    editSheetTitle: {
      fontSize: FontSizes.lg,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    countBadge: {
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      paddingHorizontal: 5,
      backgroundColor: isDark ? '#134E4A' : '#CCFBF1',
      alignItems: 'center',
      justifyContent: 'center',
    },
    countBadgeText: {
      fontSize: 10,
      fontWeight: '800',
      color: isDark ? '#5EEAD4' : '#0F766E',
    },
    groupHeading: {
      fontSize: FontSizes.sm,
      fontWeight: '700',
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      marginBottom: Spacing.sm,
      marginLeft: 4,
    },
    quickMenuCard: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
      paddingVertical: 4,
      marginBottom: Spacing.lg,
      overflow: 'hidden',
    },
    quickMenuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.md,
      paddingVertical: 12,
      gap: Spacing.sm,
    },
    quickMenuIcon: {
      width: 36,
      height: 36,
      borderRadius: BorderRadius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    quickMenuTitle: {
      fontSize: FontSizes.sm,
      fontWeight: '700',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    quickMenuSub: {
      fontSize: 11,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      marginTop: 2,
    },
    quickMenuDivider: {
      height: 1,
      backgroundColor: isDark ? '#1F2937' : '#F1F5F9',
      marginLeft: Spacing.md + 36 + Spacing.sm,
      marginRight: Spacing.md,
    },
    privateOfferBadge: {
      backgroundColor: '#FEF3C7',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    privateOfferBadgeText: {
      fontSize: 9,
      fontWeight: '800',
      color: '#D97706',
    },
    avatarRow: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: CustomerColors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarText: { color: '#fff', fontWeight: '800', fontSize: FontSizes.lg },
    avatarName: {
      fontSize: FontSizes.base,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    avatarEmail: {
      fontSize: FontSizes.sm,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
    },
    verifiedPill: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: Spacing.xs,
      gap: 4,
    },
    verifiedPillText: {
      color: CustomerColors.success,
      fontSize: FontSizes.xs,
      fontWeight: '700',
    },
    tabBar: { paddingVertical: Spacing.sm, gap: Spacing.sm },
    tab: {
      paddingHorizontal: Spacing.md,
      paddingVertical: 8,
      borderRadius: BorderRadius.pill,
      backgroundColor: isDark ? '#1F2937' : CustomerColors.white,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
    },
    tabActive: {
      backgroundColor: CustomerColors.teal600,
      borderColor: CustomerColors.teal600,
    },
    tabText: {
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      fontWeight: '700',
    },
    tabTextActive: { color: '#fff' },
    cardSection: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
      padding: Spacing.md,
      marginTop: Spacing.sm,
    },
    sectionTitle: {
      fontSize: FontSizes.sm,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      marginBottom: Spacing.sm,
    },
    input: {
      borderWidth: 1,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      marginBottom: Spacing.sm,
      fontSize: FontSizes.sm,
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      backgroundColor: isDark ? '#1F2937' : CustomerColors.white,
    },
    inputError: {
      borderColor: CustomerColors.danger,
    },
    errorText: {
      color: CustomerColors.danger,
      fontSize: 11,
      marginTop: -4,
      marginBottom: Spacing.sm,
      marginLeft: 4,
    },
    label: {
      fontSize: FontSizes.xs,
      fontWeight: '700',
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      marginBottom: Spacing.xs,
      textTransform: 'uppercase',
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    inlineRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    inlineInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.sm,
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      backgroundColor: isDark ? '#1F2937' : CustomerColors.white,
    },
    smallActionBtn: {
      backgroundColor: CustomerColors.primary,
      borderRadius: BorderRadius.md,
      padding: Spacing.sm,
    },
    chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
    chipPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
      backgroundColor: isDark ? '#1F2937' : CustomerColors.bg,
      borderRadius: BorderRadius.pill,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 6,
    },
    chipText: {
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      fontSize: FontSizes.xs,
    },
    addressCard: {
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
      borderRadius: BorderRadius.md,
      padding: Spacing.md,
      marginTop: Spacing.sm,
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
    },
    addressTitle: {
      fontSize: FontSizes.sm,
      fontWeight: '700',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    addressText: {
      fontSize: FontSizes.xs,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      marginTop: 2,
    },
    passwordRow: { flexDirection: 'row', alignItems: 'center' },
    eyeBtn: { marginLeft: Spacing.sm, padding: Spacing.xs },
    dobInput: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    dobValue: {
      fontSize: FontSizes.sm,
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    dobPlaceholder: {
      fontSize: FontSizes.sm,
      color: isDark ? '#6B7280' : '#9CA3AF',
    },
    logoutBtn: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 6,
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 0, 0, 0.3)' : '#FFD0D0',
      backgroundColor: isDark ? 'rgba(255, 0, 0, 0.15)' : '#FFF5F5',
    },
    logoutBtnText: {
      fontSize: FontSizes.xs,
      fontWeight: '700',
      color: CustomerColors.primary,
    },
    // ── Logout Modal ──────────────────────────────────────────────────────────
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'flex-end',
    },
    modalSheet: {
      backgroundColor: isDark ? '#111827' : '#FFFFFF',
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.md,
      paddingBottom: 36,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 20,
    },
    modalHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: isDark ? '#374151' : '#E2E8F0',
      marginBottom: Spacing.lg,
    },
    modalIconWrap: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: isDark ? 'rgba(255, 0, 0, 0.15)' : '#FFF0F0',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.md,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 0, 0, 0.3)' : '#FFD0D0',
    },
    modalTitle: {
      fontSize: FontSizes.xl,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : '#1A1A2E',
      marginBottom: 8,
      textAlign: 'center',
    },
    modalSubtitle: {
      fontSize: FontSizes.sm,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: Spacing.xl,
      paddingHorizontal: Spacing.sm,
    },
    modalConfirmBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: CustomerColors.primary,
      borderRadius: BorderRadius.lg,
      paddingVertical: 14,
      width: '100%',
      marginBottom: Spacing.sm,
      shadowColor: CustomerColors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    modalConfirmBtnText: {
      color: '#FFFFFF',
      fontSize: FontSizes.base,
      fontWeight: '700',
      letterSpacing: 0.3,
    },
    modalCancelBtn: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? '#1F2937' : '#F8FAFC',
      borderRadius: BorderRadius.lg,
      paddingVertical: 14,
      width: '100%',
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E2E8F0',
    },
    modalCancelBtnText: {
      color: isDark ? '#D1D5DB' : CustomerColors.textSecondary,
      fontSize: FontSizes.base,
      fontWeight: '600',
    },
    guestContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: Spacing.xl,
      marginTop: 40,
    },
    guestAvatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: isDark ? 'rgba(255, 0, 0, 0.15)' : '#FEE2E2',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.lg,
    },
    guestTitle: {
      fontSize: FontSizes.xl,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      marginBottom: Spacing.xs,
      textAlign: 'center',
    },
    guestSubtitle: {
      fontSize: FontSizes.sm,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: Spacing.xl,
      maxWidth: 280,
    },
    guestLoginActionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: CustomerColors.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: BorderRadius.pill,
      shadowColor: CustomerColors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    guestLoginActionBtnText: {
      color: '#FFFFFF',
      fontSize: FontSizes.base,
      fontWeight: '700',
    },
    feedbackModalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
    },
    feedbackCard: {
      backgroundColor: isDark ? '#111827' : '#FFFFFF',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      alignItems: 'center',
      width: '100%',
      maxWidth: 340,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : '#E5E7EB',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.4 : 0.15,
      shadowRadius: 16,
      elevation: 8,
    },
    feedbackIconWrap: {
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.md,
    },
    feedbackSuccessIconWrap: {
      backgroundColor: isDark ? 'rgba(22, 163, 74, 0.15)' : '#DCFCE7',
    },
    feedbackErrorIconWrap: {
      backgroundColor: isDark ? 'rgba(220, 38, 38, 0.15)' : '#FEE2E2',
    },
    feedbackTitle: {
      fontSize: FontSizes.lg,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
      marginBottom: Spacing.xs,
      textAlign: 'center',
    },
    feedbackSubtitle: {
      fontSize: FontSizes.sm,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: Spacing.lg,
    },
    feedbackActionBtn: {
      width: '100%',
      paddingVertical: 12,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    feedbackActionBtnText: {
      color: '#FFFFFF',
      fontSize: FontSizes.base,
      fontWeight: '700',
    },
    genderModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: Spacing.md,
    },
    genderModalSheet: {
      width: '90%',
      maxWidth: 360,
      backgroundColor: isDark ? '#111827' : '#FFFFFF',
      borderRadius: BorderRadius.xl,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
      elevation: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
    },
    genderModalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1F2937' : '#F3F4F6',
    },
    genderModalTitle: {
      fontSize: FontSizes.base,
      fontWeight: '800',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    genderModalItem: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1F2937' : '#F3F4F6',
    },
    genderModalItemText: {
      fontSize: FontSizes.sm,
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    genderModalItemTextActive: {
      color: CustomerColors.teal700,
      fontWeight: '700',
    },
  });