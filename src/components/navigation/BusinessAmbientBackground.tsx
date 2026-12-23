import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  Package,
  ShoppingBag,
  Sparkles,
  Tag,
  TrendingUp,
} from 'lucide-react-native';
import { CustomerColors } from '../../styles/theme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

function useLoop(
  animate: boolean,
  duration: number,
  delay = 0,
  pingPong = true,
) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) {
      progress.setValue(0);
      return;
    }
    const timing = (toValue: number) =>
      Animated.timing(progress, {
        toValue,
        duration,
        easing: pingPong ? Easing.inOut(Easing.sin) : Easing.linear,
        useNativeDriver: true,
      });

    const sequence = pingPong
      ? Animated.sequence([timing(1), timing(0)])
      : Animated.sequence([
          timing(1),
          Animated.timing(progress, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]);

    const loop = Animated.loop(sequence);
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [animate, duration, delay, pingPong, progress]);

  return progress;
}

type AmbientOrb = {
  id: string;
  size: number;
  top: number;
  left: number;
  color: string;
  driftX: number;
  driftY: number;
  duration: number;
};

const LIGHT_ORBS: AmbientOrb[] = [
  {
    id: 'orbTeal',
    size: 310,
    top: -40,
    left: -80,
    color: CustomerColors.teal,
    driftX: 90,
    driftY: 70,
    duration: 9500,
  },
  {
    id: 'orbRed',
    size: 280,
    top: SCREEN_H * 0.28,
    left: SCREEN_W - 180,
    color: '#FF4D4D',
    driftX: -85,
    driftY: 75,
    duration: 10500,
  },
  {
    id: 'orbMint',
    size: 300,
    top: SCREEN_H * 0.62,
    left: -70,
    color: '#14B8A6',
    driftX: 95,
    driftY: -65,
    duration: 11200,
  },
];

const DARK_ORBS: AmbientOrb[] = [
  {
    id: 'orbTealDark',
    size: 310,
    top: -40,
    left: -80,
    color: '#14B8A6',
    driftX: 90,
    driftY: 70,
    duration: 9500,
  },
  {
    id: 'orbRedDark',
    size: 280,
    top: SCREEN_H * 0.28,
    left: SCREEN_W - 180,
    color: '#E11D48',
    driftX: -85,
    driftY: 75,
    duration: 10500,
  },
  {
    id: 'orbMintDark',
    size: 300,
    top: SCREEN_H * 0.62,
    left: -70,
    color: '#0EA5E9',
    driftX: 95,
    driftY: -65,
    duration: 11200,
  },
];

function DriftingOrb({
  orb,
  opacity,
  animate,
}: {
  orb: AmbientOrb;
  opacity: number;
  animate: boolean;
}) {
  const progress = useLoop(animate, orb.duration);
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, orb.driftX],
  });
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, orb.driftY],
  });
  const scale = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.2, 1],
  });

  const gradId = `biz-${orb.id}`;

  return (
    <Animated.View
      style={[
        styles.abs,
        {
          width: orb.size,
          height: orb.size,
          top: orb.top,
          left: orb.left,
          transform: [{ translateX }, { translateY }, { scale }],
        },
      ]}
    >
      <Svg width={orb.size} height={orb.size}>
        <Defs>
          <RadialGradient id={gradId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={orb.color} stopOpacity={opacity} />
            <Stop
              offset="58%"
              stopColor={orb.color}
              stopOpacity={opacity * 0.45}
            />
            <Stop offset="100%" stopColor={orb.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle
          cx={orb.size / 2}
          cy={orb.size / 2}
          r={orb.size / 2}
          fill={`url(#${gradId})`}
        />
      </Svg>
    </Animated.View>
  );
}

const MOTIFS = [
  {
    id: 'trend',
    Icon: TrendingUp,
    top: 0.14,
    left: 0.85,
    size: 24,
    duration: 4400,
    delay: 0,
    tint: 'teal' as const,
  },
  {
    id: 'pkg',
    Icon: Package,
    top: 0.36,
    left: 0.05,
    size: 22,
    duration: 5000,
    delay: 500,
    tint: 'red' as const,
  },
  {
    id: 'tag',
    Icon: Tag,
    top: 0.58,
    left: 0.87,
    size: 22,
    duration: 4700,
    delay: 900,
    tint: 'red' as const,
  },
  {
    id: 'bag',
    Icon: ShoppingBag,
    top: 0.78,
    left: 0.08,
    size: 21,
    duration: 4200,
    delay: 300,
    tint: 'teal' as const,
  },
  {
    id: 'spark',
    Icon: Sparkles,
    top: 0.88,
    left: 0.52,
    size: 20,
    duration: 4600,
    delay: 700,
    tint: 'teal' as const,
  },
];

function FloatingMotif({
  item,
  isDark,
  animate,
}: {
  item: (typeof MOTIFS)[number];
  isDark: boolean;
  animate: boolean;
}) {
  const progress = useLoop(animate, item.duration, item.delay);
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -14],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-7deg', '7deg'],
  });

  const color =
    item.tint === 'teal'
      ? isDark
        ? '#2DD4BF'
        : CustomerColors.teal
      : isDark
        ? '#FB7185'
        : CustomerColors.primary;

  const { Icon } = item;

  return (
    <Animated.View
      style={[
        styles.abs,
        {
          top: item.top * SCREEN_H,
          left: item.left * SCREEN_W,
          opacity: isDark ? 0.14 : 0.12,
          transform: [{ translateY }, { rotate }],
        },
      ]}
    >
      <Icon size={item.size} color={color} strokeWidth={1.7} />
    </Animated.View>
  );
}

const PARTICLES = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  x: ((i * 41 + 11) % 94) / 100,
  size: 5 + ((i * 3) % 7),
  duration: 9500 + ((i * 1400) % 6000),
  delay: (i * 950) % 8500,
  sway: 10 + ((i * 5) % 14),
  isRed: i % 3 === 1,
}));

function RisingParticle({
  particle,
  isDark,
  animate,
}: {
  particle: (typeof PARTICLES)[number];
  isDark: boolean;
  animate: boolean;
}) {
  const progress = useLoop(animate, particle.duration, particle.delay, false);
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_H + 16, -30],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, particle.sway, 0, -particle.sway, 0],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.12, 0.82, 1],
    outputRange: [0, 0.85, 0.7, 0],
  });

  const strokeColor = particle.isRed
    ? isDark
      ? 'rgba(255, 102, 102, 0.34)'
      : 'rgba(255, 0, 0, 0.20)'
    : isDark
      ? 'rgba(45, 212, 191, 0.36)'
      : 'rgba(15, 163, 177, 0.26)';

  const fillColor = particle.isRed
    ? isDark
      ? 'rgba(255, 102, 102, 0.14)'
      : 'rgba(255, 0, 0, 0.08)'
    : isDark
      ? 'rgba(45, 212, 191, 0.14)'
      : 'rgba(15, 163, 177, 0.10)';

  return (
    <Animated.View
      style={[
        styles.abs,
        {
          left: particle.x * SCREEN_W,
          top: 0,
          width: particle.size,
          height: particle.size,
          borderRadius: particle.size / 2,
          borderWidth: 1,
          borderColor: strokeColor,
          backgroundColor: fillColor,
          opacity: animate ? opacity : 0,
          transform: [{ translateX }, { translateY }],
        },
      ]}
    />
  );
}

/**
 * Rich, non-interactive Remise Business ambient background:
 * multi-stop mint/pearl/blush aurora mesh + geometric contour arcs +
 * drifting brand glow orbs + subtle merchant micro-motifs.
 */
export function BusinessAmbientBackground({ isDark }: { isDark: boolean }) {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(v => mounted && setReduceMotion(!!v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  const orbs = isDark ? DARK_ORBS : LIGHT_ORBS;
  const orbOpacity = isDark ? 0.22 : 0.20;
  const animate = !reduceMotion;

  const arcTeal = isDark ? 'rgba(45, 212, 191, 0.12)' : 'rgba(15, 163, 177, 0.13)';
  const arcRed = isDark ? 'rgba(255, 77, 77, 0.10)' : 'rgba(255, 0, 0, 0.09)';

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Base multi-tone aurora mesh + subtle geometric contour arcs */}
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`}
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="bizMeshCanvas" x1="0" y1="0" x2="1" y2="1">
            <Stop
              offset="0"
              stopColor={isDark ? '#0B1C26' : '#DFF3F5'}
            />
            <Stop
              offset="0.38"
              stopColor={isDark ? '#0A101D' : '#F1F9FA'}
            />
            <Stop
              offset="0.72"
              stopColor={isDark ? '#111322' : '#FAF6F6'}
            />
            <Stop
              offset="1"
              stopColor={isDark ? '#1D1018' : '#FFE8E8'}
            />
          </LinearGradient>
        </Defs>

        <Rect
          x="0"
          y="0"
          width={SCREEN_W}
          height={SCREEN_H}
          fill="url(#bizMeshCanvas)"
        />

        {/* Top-right decorative concentric geometric arcs */}
        <Circle
          cx={SCREEN_W + 20}
          cy={40}
          r={150}
          fill="none"
          stroke={arcTeal}
          strokeWidth={1.2}
        />
        <Circle
          cx={SCREEN_W + 20}
          cy={40}
          r={210}
          fill="none"
          stroke={arcRed}
          strokeWidth={1}
          strokeDasharray="6 6"
        />

        {/* Soft diagonal wave ribbon across mid-screen */}
        <Path
          d={`M -30 ${SCREEN_H * 0.42} C ${SCREEN_W * 0.32} ${SCREEN_H * 0.34}, ${SCREEN_W * 0.68} ${SCREEN_H * 0.52}, ${SCREEN_W + 30} ${SCREEN_H * 0.44}`}
          fill="none"
          stroke={arcTeal}
          strokeWidth={1.3}
        />
        <Path
          d={`M -30 ${SCREEN_H * 0.46} C ${SCREEN_W * 0.35} ${SCREEN_H * 0.38}, ${SCREEN_W * 0.65} ${SCREEN_H * 0.56}, ${SCREEN_W + 30} ${SCREEN_H * 0.48}`}
          fill="none"
          stroke={arcRed}
          strokeWidth={1}
        />

        {/* Bottom-left decorative concentric geometric arcs */}
        <Circle
          cx={-24}
          cy={SCREEN_H - 90}
          r={145}
          fill="none"
          stroke={arcRed}
          strokeWidth={1.1}
        />
        <Circle
          cx={-24}
          cy={SCREEN_H - 90}
          r={205}
          fill="none"
          stroke={arcTeal}
          strokeWidth={1}
          strokeDasharray="5 7"
        />
      </Svg>

      {/* Slow-drifting soft brand glow orbs */}
      {orbs.map(orb => (
        <DriftingOrb
          key={orb.id}
          orb={orb}
          opacity={orbOpacity}
          animate={animate}
        />
      ))}

      {/* Delicate rising particles */}
      {PARTICLES.map(particle => (
        <RisingParticle
          key={particle.id}
          particle={particle}
          isDark={isDark}
          animate={animate}
        />
      ))}

      {/* Subtle merchant micro-motifs near edges */}
      {MOTIFS.map(item => (
        <FloatingMotif
          key={item.id}
          item={item}
          isDark={isDark}
          animate={animate}
        />
      ))}
    </View>
  );
}

/**
 * Wraps Business App tab and stack screens with a solid base layer + the
 * BusinessAmbientBackground so transitions never bleed through.
 */
export function BusinessBackgroundLayout({
  isDark,
  children,
}: {
  isDark: boolean;
  children: React.ReactNode;
}) {
  return (
    <View
      style={[
        styles.layoutRoot,
        { backgroundColor: isDark ? '#0A101D' : '#ECF6F7' },
      ]}
    >
      <BusinessAmbientBackground isDark={isDark} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  layoutRoot: {
    flex: 1,
  },
  abs: {
    position: 'absolute',
  },
});
