import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  SlidersHorizontal,
  Bell,
  Save,
  CheckCircle,
} from 'lucide-react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage, SUPPORTED_LANGUAGES } from '../../i18n';
import {
  CustomerColors,
  Spacing,
  FontSizes,
  BorderRadius,
} from '../../styles/theme';

// Ported from client/app/settings/page.tsx — same 4 tabs, in the same
// order, with the same "which tabs are real vs. client-only stub" split:
// Account save is a local merge into the stored user object (no backend
// PATCH — matches web exactly, not a mobile shortcut); Preferences and
// Notifications toggles are local component state only, "Save" just shows
// a toast, nothing persisted (matches web); Security is the one real
// backend call (POST /api/auth/change-password).
type Tab = 'account' | 'preferences' | 'security' | 'notifications';


export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const route = useRoute<any>();
  const requestedTab = route.params?.initialTab;
  const [activeTab, setActiveTab] = useState<Tab>(
    requestedTab === 'preferences' || requestedTab === 'notifications' ? requestedTab : 'preferences',
  );
  // Opened from a Profile row (Preferences / Notifications): show only that section
  const singleSection = !!route.params?.single;

  // Account details now live on the Profile page
  useEffect(() => {
    if (requestedTab === 'account') navigation.replace?.('Profile');
  }, [requestedTab, navigation]);

  const tabs = useMemo<{
    id: Tab;
    label: string;
    icon: (color: string) => React.ReactNode;
  }[]>(() => [
    {
      id: 'preferences',
      label: t('profile.preferencesTab') || 'Preferences',
      icon: c => <SlidersHorizontal size={15} color={c} />,
    },
    {
      id: 'notifications',
      label: t('profile.notificationsTab') || 'Notifications',
      icon: c => <Bell size={15} color={c} />,
    },
  ], [t]);

  useEffect(() => {
    if (!singleSection) return;
    const label = tabs.find(tab => tab.id === activeTab)?.label;
    if (label) navigation.setOptions({ title: label });
  }, [singleSection, activeTab, tabs, navigation]);

  return (
    <View style={styles.container}>
      {!singleSection && (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBar}
        contentContainerStyle={{ paddingHorizontal: Spacing.md }}
      >
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tabItem,
              activeTab === tab.id && styles.tabItemActive,
            ]}
            onPress={() => setActiveTab(tab.id)}
          >
            {tab.icon(
              activeTab === tab.id
                ? CustomerColors.primary
                : (isDark ? '#9CA3AF' : CustomerColors.textSecondary),
            )}
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.id && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      )}

      <ScrollView
        style={styles.content}
        contentContainerStyle={{
          padding: Spacing.lg,
          paddingBottom: Spacing.xxl,
        }}
      >
        {activeTab === 'preferences' && <PreferencesTab />}
        {activeTab === 'notifications' && <NotificationsTab />}

      </ScrollView>
    </View>
  );
}

function PreferencesTab() {
  const { setTheme, isDark } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const darkMode = isDark;
  const setDarkMode = (val: boolean) => setTheme(val ? 'dark' : 'light');
  const [newsletter, setNewsletter] = useState(true);
  const [currency, setCurrency] = useState('INR');
  const [saved, setSaved] = useState(false);
  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <View style={styles.card}>
        <ToggleRow
          label={t('common.darkMode')}
          desc={t('settings.darkModeDesc')}
          value={darkMode}
          onChange={setDarkMode}
        />
        <ToggleRow
          label={t('settings.newsletterLabel')}
          desc={t('settings.newsletterDesc')}
          value={newsletter}
          onChange={setNewsletter}
          last
        />
      </View>

      <Text style={styles.label}>{t('common.language')}</Text>
      <View style={styles.chipRow}>
        {SUPPORTED_LANGUAGES.map(item => (
          <TouchableOpacity
            key={item.code}
            style={[styles.chip, language === item.code && styles.chipActive]}
            onPress={() => setLanguage(item.code)}
          >
            <Text
              style={[
                styles.chipText,
                language === item.code && styles.chipTextActive,
              ]}
            >
              {item.nativeLabel} ({item.label})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>{t('common.currency')}</Text>
      <View style={styles.chipRow}>
        {[
          ['INR', '₹ INR'],
          ['USD', '$ USD'],
        ].map(([code, label]) => (
          <TouchableOpacity
            key={code}
            style={[styles.chip, currency === code && styles.chipActive]}
            onPress={() => setCurrency(code)}
          >
            <Text
              style={[
                styles.chipText,
                currency === code && styles.chipTextActive,
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        {saved ? (
          <CheckCircle size={15} color="#fff" />
        ) : (
          <Save size={15} color="#fff" />
        )}
        <Text style={styles.saveBtnText}>
          {saved ? (t('store.savedSuccessBadge') || 'Saved!') : (t('settings.savePreferencesBtn') || 'Save Preferences')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function NotificationsTab() {
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  const [prefs, setPrefs] = useState({
    orderUpdates: true,
    promotions: true,
    nearbyOffers: true,
    emailDigest: false,
    pushEnabled: false,
    smsAlerts: false,
  });
  const [saved, setSaved] = useState(false);
  const toggle = (k: keyof typeof prefs) =>
    setPrefs(p => ({ ...p, [k]: !p[k] }));
  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <View>
      <Text style={styles.groupLabel}>{t('settings.emailNotificationsTitle')}</Text>
      <View style={styles.card}>
        <ToggleRow
          label={t('settings.orderUpdatesLabel')}
          desc={t('settings.orderUpdatesDesc')}
          value={prefs.orderUpdates}
          onChange={() => toggle('orderUpdates')}
        />
        <ToggleRow
          label={t('settings.promotionsLabel')}
          desc={t('settings.promotionsDesc')}
          value={prefs.promotions}
          onChange={() => toggle('promotions')}
        />
        <ToggleRow
          label={t('settings.weeklyDigestLabel')}
          desc={t('settings.weeklyDigestDesc')}
          value={prefs.emailDigest}
          onChange={() => toggle('emailDigest')}
          last
        />
      </View>

      <Text style={styles.groupLabel}>{t('settings.pushSmsTitle')}</Text>
      <View style={styles.card}>
        <ToggleRow
          label={t('settings.nearbyOffersLabel')}
          desc={t('settings.nearbyOffersDesc')}
          value={prefs.nearbyOffers}
          onChange={() => toggle('nearbyOffers')}
        />
        <ToggleRow
          label={t('settings.pushAlertsLabel')}
          desc={t('settings.pushAlertsDesc')}
          value={prefs.pushEnabled}
          onChange={() => toggle('pushEnabled')}
        />
        <ToggleRow
          label={t('settings.smsAlertsLabel')}
          desc={t('settings.smsAlertsDesc')}
          value={prefs.smsAlerts}
          onChange={() => toggle('smsAlerts')}
          last
        />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        {saved ? (
          <CheckCircle size={15} color="#fff" />
        ) : (
          <Save size={15} color="#fff" />
        )}
        <Text style={styles.saveBtnText}>
          {saved ? (t('store.savedSuccessBadge') || 'Saved!') : (t('settings.savePreferencesBtn') || 'Save Preferences')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function ToggleRow({
  label,
  desc,
  value,
  onChange,
  last,
}: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  const { isDark } = useTheme();
  const styles = useMemo(() => getStyles(isDark), [isDark]);
  return (
    <View style={[styles.toggleRow, !last && styles.toggleRowBorder]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleDesc}>{desc}</Text>
      </View>
      <TouchableOpacity
        style={[styles.switch, value && styles.switchActive]}
        onPress={() => onChange(!value)}
      >
        <View style={[styles.switchThumb, value && styles.switchThumbActive]} />
      </TouchableOpacity>
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    tabBar: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1F2937' : CustomerColors.border,
      flexGrow: 0,
    },
    tabItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.md,
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
    },
    tabItemActive: { borderBottomColor: CustomerColors.primary },
    tabLabel: {
      fontSize: FontSizes.sm,
      fontWeight: '600',
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
    },
    tabLabelActive: { color: CustomerColors.primary },
    content: { flex: 1 },
    avatarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      marginBottom: Spacing.lg,
    },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: CustomerColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: { color: '#fff', fontSize: FontSizes.lg, fontWeight: '800' },
    avatarName: {
      fontSize: FontSizes.base,
      fontWeight: '700',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    avatarEmail: {
      fontSize: FontSizes.xs,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
    },
    verifiedPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : CustomerColors.successBg,
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: BorderRadius.pill,
      marginTop: 4,
    },
    verifiedPillText: {
      fontSize: 10,
      fontWeight: '700',
      color: CustomerColors.success,
    },
    unverifiedPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: isDark ? 'rgba(234, 179, 8, 0.15)' : CustomerColors.warningBg,
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: BorderRadius.pill,
      marginTop: 4,
    },
    unverifiedPillText: {
      fontSize: 10,
      fontWeight: '700',
      color: CustomerColors.warning,
    },
    label: {
      fontSize: FontSizes.xs,
      fontWeight: '700',
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: Spacing.xs,
    },
    input: {
      backgroundColor: isDark ? '#1F2937' : CustomerColors.white,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      fontSize: FontSizes.base,
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    passwordRow: { flexDirection: 'row', alignItems: 'center' },
    eyeBtn: { position: 'absolute', right: Spacing.md },
    saveBtn: {
      flexDirection: 'row',
      gap: Spacing.xs,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: CustomerColors.primary,
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.md,
      marginTop: Spacing.sm,
    },
    saveBtnDisabled: { opacity: 0.4 },
    saveBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSizes.sm },
    card: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
      padding: Spacing.md,
      marginBottom: Spacing.lg,
    },
    groupLabel: {
      fontSize: FontSizes.xs,
      fontWeight: '700',
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: Spacing.sm,
    },
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.xs,
      marginBottom: Spacing.md,
    },
    chip: {
      paddingHorizontal: Spacing.md,
      paddingVertical: 8,
      borderRadius: BorderRadius.pill,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : CustomerColors.steelBorder,
      backgroundColor: isDark ? '#1F2937' : CustomerColors.white,
    },
    chipActive: {
      backgroundColor: CustomerColors.teal600,
      borderColor: CustomerColors.teal600,
    },
    chipText: {
      fontSize: FontSizes.xs,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      fontWeight: '600',
    },
    chipTextActive: { color: '#fff' },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.sm,
    },
    toggleRowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1F2937' : '#F5F5F5',
    },
    toggleLabel: {
      fontSize: FontSizes.sm,
      fontWeight: '600',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    toggleDesc: {
      fontSize: FontSizes.xs,
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      marginTop: 2,
    },
    switch: {
      width: 44,
      height: 24,
      borderRadius: 12,
      backgroundColor: isDark ? '#374151' : '#E5E7EB',
      padding: 2,
    },
    switchActive: { backgroundColor: CustomerColors.primary },
    switchThumb: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: '#fff',
    },
    switchThumbActive: { transform: [{ translateX: 20 }] },
    infoBanner: {
      flexDirection: 'row',
      gap: Spacing.sm,
      alignItems: 'flex-start',
      backgroundColor: isDark ? 'rgba(15, 163, 177, 0.15)' : CustomerColors.mint,
      borderWidth: 1,
      borderColor: isDark ? '#0F766E' : CustomerColors.steelBorder,
      borderRadius: BorderRadius.lg,
      padding: Spacing.md,
      marginBottom: Spacing.lg,
    },
    infoBannerText: {
      flex: 1,
      fontSize: FontSizes.sm,
      color: isDark ? '#5EEAD4' : CustomerColors.teal700,
    },
    errorText: {
      color: CustomerColors.primary,
      fontSize: FontSizes.sm,
      marginBottom: Spacing.sm,
    },
    fieldError: {
      color: CustomerColors.primary,
      fontSize: FontSizes.xs,
      marginTop: Spacing.xs,
      marginBottom: Spacing.sm,
    },
    successText: {
      color: CustomerColors.success,
      fontSize: FontSizes.sm,
      marginBottom: Spacing.sm,
    },
    signOutBtn: {
      flexDirection: 'row',
      gap: Spacing.xs,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: Spacing.xl,
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.md,
      backgroundColor: isDark ? 'rgba(255, 0, 0, 0.15)' : CustomerColors.dangerBg,
    },
    signOutText: {
      color: CustomerColors.primary,
      fontWeight: '700',
      fontSize: FontSizes.sm,
    },
  });
