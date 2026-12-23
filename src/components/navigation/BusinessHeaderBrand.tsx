import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { CustomerColors } from '../../styles/theme';

/**
 * Top header brand mark for the Remise Business App:
 * official Remise shopping-bag logo + "Remise" wordmark.
 */
export default function BusinessHeaderBrand() {
  const { isDark } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.logoBadge}>
        <Svg width={30} height={30} viewBox="0 0 200 200">
          {/* Brand Red Rounded Background */}
          <Rect width="200" height="200" rx="46" fill={CustomerColors.primary} />

          {/* Shopping Bag Handle */}
          <Path
            d="M 68 98 Q 68 50 100 50 Q 132 50 132 98"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="13"
            strokeLinecap="round"
          />

          {/* Shopping Bag Body */}
          <Rect x="46" y="98" width="108" height="82" rx="12" fill="#FFFFFF" />

          {/* Clasp Dot */}
          <Circle cx="100" cy="116" r="7" fill={CustomerColors.primary} />

          {/* Geometric "R" */}
          <Path
            d="M 69 131 H 87 C 95 131 99 135 99 142 C 99 147 96 151 91 152.5 L 100 166 H 90 L 82.5 153.5 H 78 V 166 H 69 Z M 78 138 V 146.5 H 86 C 88.8 146.5 90.5 145 90.5 142.2 C 90.5 139.5 88.8 138 86 138 Z"
            fill={CustomerColors.primary}
            fillRule="evenodd"
          />

          {/* Geometric "E" */}
          <Path
            d="M 103 131 H 130 V 138.5 H 112 V 144.8 H 128 V 152 H 112 V 158.5 H 131 V 166 H 103 Z"
            fill="#CC0000"
          />
        </Svg>
      </View>

      <Text
        style={[
          styles.brandText,
          { color: isDark ? '#F9FAFB' : CustomerColors.black },
        ]}
        numberOfLines={1}
      >
        Remise
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    overflow: 'hidden',
  },
  brandText: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
