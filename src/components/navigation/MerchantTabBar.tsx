import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MoreHorizontal } from 'lucide-react-native';
import {
  BusinessStaticTabBar,
  BusinessTabBarItem,
  buildBusinessTabBarItems,
} from './BusinessBottomTabBar';
import { useTheme } from '../../context/ThemeContext';
import { CustomerColors, Spacing, FontSizes, BorderRadius, Shadows } from '../../styles/theme';

/**
 * Wholesaler and Home Business have too many tab destinations (Overview,
 * Analytics, Categories, Products, Offers, Customers, Orders, Settings) to
 * fit comfortably in one floating bar — the extra icons got cramped and
 * their labels unreadably small. This renders the same bar with the given
 * `overflowKeys` collapsed into a single "More" icon that opens a sheet
 * listing them, instead of fitting all of them in the row.
 *
 * Purely presentational: every overflowed item keeps its own route/onPress
 * untouched, so navigating to it (from here or anywhere else, e.g.
 * `navigation.navigate('WholesalerSettings')`) still works exactly as before.
 */
function MoreOverflowBar({
  items,
  overflowKeys,
  moreLabel,
  extraItems = [],
}: {
  items: BusinessTabBarItem[];
  overflowKeys: string[];
  moreLabel: string;
  extraItems?: BusinessTabBarItem[];
}) {
  const { isDark } = useTheme();
  const styles = getSheetStyles(isDark);
  const [sheetOpen, setSheetOpen] = useState(false);

  const overflowItems = [...items.filter(i => overflowKeys.includes(i.key)), ...extraItems];
  const primaryItems = items.filter(i => !overflowKeys.includes(i.key));
  const overflowFocused = overflowItems.some(i => i.isFocused);
  const activeColor = isDark ? CustomerColors.primaryLight : CustomerColors.primary;
  const inactiveColor = isDark ? '#CBD5E1' : '#334155';

  const moreItem: BusinessTabBarItem = {
    key: '__more__',
    label: moreLabel,
    isFocused: overflowFocused,
    onPress: () => setSheetOpen(true),
    renderIcon: ({ color, size }) => <MoreHorizontal color={color} size={size} />,
  };

  return (
    <>
      <BusinessStaticTabBar items={[...primaryItems, moreItem]} />
      <Modal visible={sheetOpen} transparent animationType="fade" onRequestClose={() => setSheetOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setSheetOpen(false)}>
          <View style={styles.sheet} onStartShouldSetResponder={() => true}>
            <Text style={styles.sheetTitle}>{moreLabel}</Text>
            {overflowItems.map(item => {
              const color = item.isFocused ? activeColor : inactiveColor;
              return (
                <Pressable
                  key={item.key}
                  style={({ pressed }) => [styles.sheetRow, pressed && styles.sheetRowPressed]}
                  onPress={() => {
                    setSheetOpen(false);
                    item.onPress();
                  }}
                >
                  <View style={styles.sheetIconWrap}>
                    {item.renderIcon({ focused: item.isFocused, color, size: 19 })}
                  </View>
                  <Text style={styles.sheetRowLabel}>{item.label}</Text>
                  {item.badge !== undefined && item.badge !== null && item.badge !== '' ? (
                    <View style={styles.sheetBadge}>
                      <Text style={styles.sheetBadgeText}>{String(item.badge)}</Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

/** For a Stack-pushed screen's manually-built BusinessTabBarItem[] (e.g. WholesalerStackBar). */
export function MerchantStackTabBar({
  items,
  overflowKeys,
  moreLabel,
  extraItems,
}: {
  items: BusinessTabBarItem[];
  overflowKeys: string[];
  moreLabel: string;
  extraItems?: BusinessTabBarItem[];
}) {
  return <MoreOverflowBar items={items} overflowKeys={overflowKeys} moreLabel={moreLabel} extraItems={extraItems} />;
}

/** Drop-in `tabBar` prop renderer for a Tab.Navigator. */
export default function MerchantBottomTabBar(
  props: BottomTabBarProps & { overflowKeys: string[]; moreLabel: string; extraItems?: BusinessTabBarItem[] },
) {
  const { overflowKeys, moreLabel, extraItems, ...tabBarProps } = props;
  const { state, descriptors } = tabBarProps;
  const focusedOptions = descriptors[state.routes[state.index]?.key]?.options;
  const flatTabBarStyle = StyleSheet.flatten(focusedOptions?.tabBarStyle) as
    | { display?: string }
    | undefined;
  if (flatTabBarStyle?.display === 'none') {
    return null;
  }

  const items = buildBusinessTabBarItems(tabBarProps);
  return <MoreOverflowBar items={items} overflowKeys={overflowKeys} moreLabel={moreLabel} extraItems={extraItems} />;
}

const getSheetStyles = (isDark: boolean) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.xl,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : CustomerColors.steelBorder,
      ...Shadows.card,
    },
    sheetTitle: {
      fontSize: FontSizes.xs,
      fontWeight: '800',
      color: isDark ? '#9CA3AF' : CustomerColors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: Spacing.sm,
    },
    sheetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      paddingVertical: Spacing.md,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#1F2937' : '#F1F5F9',
    },
    sheetRowPressed: {
      opacity: 0.7,
    },
    sheetIconWrap: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: isDark ? '#1F2937' : CustomerColors.mint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sheetRowLabel: {
      flex: 1,
      fontSize: FontSizes.sm,
      fontWeight: '700',
      color: isDark ? '#F9FAFB' : CustomerColors.black,
    },
    sheetBadge: {
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      paddingHorizontal: 5,
      backgroundColor: CustomerColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sheetBadgeText: {
      color: CustomerColors.white,
      fontSize: 10,
      fontWeight: '800',
    },
  });
