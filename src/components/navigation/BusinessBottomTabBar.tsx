import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { CustomerColors } from '../../styles/theme';

export type BusinessTabBarItem = {
  key: string;
  label: string;
  isFocused: boolean;
  badge?: string | number;
  accessibilityLabel?: string;
  testID?: string;
  onPress: () => void;
  onLongPress?: () => void;
  renderIcon: (props: { focused: boolean; color: string; size: number }) => React.ReactNode;
  renderLabel?: (props: { focused: boolean; color: string }) => React.ReactNode;
};

/**
 * Shared floating frosted-capsule bottom menu bar renderer used by both the
 * main Tab.Navigator and pushed Stack screens across the Remise Business App.
 */
export function BusinessStaticTabBar({
  items,
}: {
  items: BusinessTabBarItem[];
}) {
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (keyboardVisible) {
    return null;
  }

  const isCompact = items.length >= 7;
  const activeColor = isDark ? CustomerColors.primaryLight : CustomerColors.primary;
  const inactiveColor = isDark ? '#CBD5E1' : '#334155';

  return (
    <View
      style={[
        styles.outerCradle,
        {
          backgroundColor: 'transparent',
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      <View
        style={[
          styles.capsuleShadow,
          isDark ? styles.capsuleShadowDark : styles.capsuleShadowLight,
        ]}
      >
        <View
          style={[
            styles.capsule,
            {
              borderColor: isDark
                ? 'rgba(187, 213, 218, 0.20)'
                : CustomerColors.steelBorder,
            },
          ]}
        >
          {/* Frosted Remise brand color wash (Mint / Teal → Frosted White → Soft Brand Red) */}
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg width="100%" height="100%" preserveAspectRatio="none">
              <Defs>
                <LinearGradient id="remiseTabBase" x1="0" y1="0.15" x2="1" y2="0.85">
                  <Stop
                    offset="0"
                    stopColor={isDark ? '#0E242B' : CustomerColors.mint}
                    stopOpacity={isDark ? '0.96' : '0.95'}
                  />
                  <Stop
                    offset="0.5"
                    stopColor={isDark ? '#111827' : CustomerColors.white}
                    stopOpacity={isDark ? '0.97' : '0.98'}
                  />
                  <Stop
                    offset="1"
                    stopColor={isDark ? '#24131A' : '#FFE8E8'}
                    stopOpacity={isDark ? '0.96' : '0.95'}
                  />
                </LinearGradient>

                <RadialGradient id="remiseTealGlow" cx="14%" cy="50%" r="52%">
                  <Stop
                    offset="0"
                    stopColor={CustomerColors.teal}
                    stopOpacity={isDark ? '0.22' : '0.16'}
                  />
                  <Stop offset="1" stopColor={CustomerColors.teal} stopOpacity="0" />
                </RadialGradient>

                <RadialGradient id="remiseRedGlow" cx="86%" cy="55%" r="52%">
                  <Stop
                    offset="0"
                    stopColor={CustomerColors.primary}
                    stopOpacity={isDark ? '0.18' : '0.11'}
                  />
                  <Stop offset="1" stopColor={CustomerColors.primary} stopOpacity="0" />
                </RadialGradient>

                <LinearGradient id="remiseGlassSheen" x1="0" y1="0" x2="0" y2="1">
                  <Stop
                    offset="0"
                    stopColor={CustomerColors.white}
                    stopOpacity={isDark ? '0.10' : '0.78'}
                  />
                  <Stop
                    offset="0.52"
                    stopColor={CustomerColors.white}
                    stopOpacity={isDark ? '0.02' : '0.18'}
                  />
                  <Stop offset="1" stopColor={CustomerColors.white} stopOpacity="0" />
                </LinearGradient>
              </Defs>

              <Rect x="0" y="0" width="100%" height="100%" fill="url(#remiseTabBase)" />
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#remiseTealGlow)" />
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#remiseRedGlow)" />
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#remiseGlassSheen)" />
            </Svg>
          </View>

          {/* Subtle inner specular glass rim */}
          <View
            pointerEvents="none"
            style={[
              styles.innerGlassRim,
              {
                borderColor: isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(255, 255, 255, 0.90)',
              },
            ]}
          />

          {/* Tab Items */}
          <View style={[styles.itemsRow, isCompact && styles.itemsRowCompact]}>
            {items.map(item => {
              const itemColor = item.isFocused ? activeColor : inactiveColor;

              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="tab"
                  accessibilityState={item.isFocused ? { selected: true } : {}}
                  accessibilityLabel={item.accessibilityLabel}
                  testID={item.testID}
                  onPress={item.onPress}
                  onLongPress={item.onLongPress}
                  style={({ pressed }) => [
                    styles.tabItem,
                    pressed && styles.tabItemPressed,
                  ]}
                >
                  <View style={styles.iconWrap}>
                    {item.renderIcon({
                      focused: item.isFocused,
                      color: itemColor,
                      size: isCompact ? 19 : 21,
                    })}

                    {item.badge !== undefined && item.badge !== null && item.badge !== '' ? (
                      <View
                        style={[
                          styles.badge,
                          {
                            borderColor: isDark ? '#111827' : CustomerColors.white,
                          },
                        ]}
                      >
                        <Text style={styles.badgeText} numberOfLines={1}>
                          {String(item.badge)}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {item.renderLabel ? (
                    item.renderLabel({ focused: item.isFocused, color: itemColor })
                  ) : (
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.78}
                      style={[
                        styles.label,
                        isCompact && styles.labelCompact,
                        {
                          color: itemColor,
                          fontWeight: item.isFocused ? '700' : '600',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  )}

                  {/* Active bottom dot indicator matching the capsule UI design */}
                  <View
                    style={[
                      styles.activeDot,
                      {
                        backgroundColor: item.isFocused ? activeColor : 'transparent',
                      },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

/**
 * Builds the BusinessTabBarItem list for a Tab.Navigator's bottom bar from
 * its raw BottomTabBarProps. Pulled out of BusinessBottomTabBar so other bar
 * renderers (e.g. a role's "collapse overflow into More" variant) can reuse
 * the exact same route → item mapping instead of duplicating it.
 *
 * Each item's `key` is the route's stable `name` (e.g. "WholesalerSettings"),
 * not its internal `route.key`, so callers can match on it reliably (it is
 * still unique per Tab.Navigator and works fine as a React list key).
 */
export function buildBusinessTabBarItems({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps): BusinessTabBarItem[] {
  return state.routes.map((route, index) => {
    const { options } = descriptors[route.key];
    const isFocused = state.index === index;
    const rawLabel =
      options.tabBarLabel !== undefined
        ? options.tabBarLabel
        : options.title !== undefined
          ? options.title
          : route.name;

    return {
      key: route.name,
      label: typeof rawLabel === 'string' ? rawLabel : route.name,
      isFocused,
      badge: options.tabBarBadge,
      accessibilityLabel: options.tabBarAccessibilityLabel,
      testID: options.tabBarButtonTestID,
      onPress: () => {
        const event = navigation.emit({
          type: 'tabPress',
          target: route.key,
          canPreventDefault: true,
        });

        if (!isFocused && !event.defaultPrevented) {
          navigation.navigate(route.name, route.params);
        }
      },
      onLongPress: () => {
        navigation.emit({
          type: 'tabLongPress',
          target: route.key,
        });
      },
      renderIcon: ({ focused, color, size }) =>
        options.tabBarIcon
          ? options.tabBarIcon({ focused, color, size })
          : null,
      renderLabel:
        typeof rawLabel === 'function'
          ? ({ focused, color }) =>
              rawLabel({
                focused,
                color,
                position: 'below-icon',
                children: route.name,
              })
          : undefined,
    };
  });
}

/**
 * Floating frosted-capsule bottom menu bar for the Remise Business App,
 * styled exclusively with the Remise brand color theme (Red / Teal / Mint).
 */
export default function BusinessBottomTabBar(props: BottomTabBarProps) {
  const { state, descriptors } = props;
  const focusedOptions = descriptors[state.routes[state.index]?.key]?.options;
  const flatTabBarStyle = StyleSheet.flatten(focusedOptions?.tabBarStyle) as
    | { display?: string }
    | undefined;
  if (flatTabBarStyle?.display === 'none') {
    return null;
  }

  const items = buildBusinessTabBarItems(props);

  return <BusinessStaticTabBar items={items} />;
}

const styles = StyleSheet.create({
  outerCradle: {
    paddingHorizontal: 12,
    paddingTop: 6,
  },
  capsuleShadow: {
    borderRadius: 26,
  },
  capsuleShadowLight: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.10,
    shadowRadius: 14,
    elevation: 8,
  },
  capsuleShadowDark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10,
  },
  capsule: {
    borderRadius: 26,
    borderWidth: 1,
    overflow: 'hidden',
  },
  innerGlassRim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 25,
    borderWidth: 1,
  },
  itemsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingTop: 9,
    paddingBottom: 7,
  },
  itemsRowCompact: {
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  tabItemPressed: {
    opacity: 0.72,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    height: 24,
  },
  label: {
    fontSize: 10.5,
    marginTop: 3,
    textAlign: 'center',
    letterSpacing: 0.1,
  },
  labelCompact: {
    fontSize: 9.5,
  },
  activeDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.25,
    marginTop: 3.5,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3.5,
    backgroundColor: CustomerColors.primary,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: CustomerColors.white,
    fontSize: 9,
    fontWeight: '800',
  },
});
