// Shared visual building blocks for the Business app's login, register and
// forgot-password screens: a light "storefront" look in the Remise brand
// colours with a peeking mascot, swaying leaves and drifting icons. Purely presentational: no auth logic.
import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { KeyRound, Mail, Package, Send, ShoppingBag, Store, Tag } from 'lucide-react-native';

export const AuthPalette = {
  // Remise website colours (see CustomerColors in styles/theme.ts).
  // Key names are kept from the first design: "sage*" = teal/mint accents.
  bg: '#F7FAFA',
  card: '#FFFFFF',
  primary: '#FF0000', // brand red: buttons, icons, links
  primaryPressed: '#E00000',
  sage: '#0FA3B1', // brand teal: illustrations, input badges
  sageLight: '#DFF1F1', // brand mint
  sageSoft: '#EEF8F8',
  inputBg: '#F3F8F8',
  border: '#E3EEEF',
  heading: '#111827',
  text: '#111827',
  muted: '#6B7280',
  placeholder: '#64748B',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
};

// ─── motion helpers ──────────────────────────────────────────────────────

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(v => alive && setReduce(!!v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', v => setReduce(!!v));
    return () => {
      alive = false;
      sub?.remove?.();
    };
  }, []);
  return reduce;
}

/** Endless 0 → 1 → 0 value, used for sway / bob / drift. */
function useLoop(duration: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) {
      v.setValue(0.5);
      return;
    }
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v, duration, delay, reduce]);
  return v;
}

/** Fade + slide-up entrance. Returns an animated style. */
export function useEntrance(delay = 0, distance = 24) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration: 600,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [v, delay]);
  return {
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
  };
}

// ─── background: leaves, soft blobs, drifting icons ─────────────────────

function LeafBranch({ height, color }: { height: number; color: string }) {
  const leaves = [
    { x: 30, y: 30, r: -40 },
    { x: 30, y: 30, r: 40, flip: true },
    { x: 28, y: 62, r: -50 },
    { x: 32, y: 78, r: 50, flip: true },
    { x: 26, y: 108, r: -55 },
    { x: 33, y: 124, r: 55, flip: true },
    { x: 24, y: 152, r: -60 },
    { x: 34, y: 168, r: 60, flip: true },
  ];
  return (
    <Svg width={height * 0.33} height={height} viewBox="0 0 60 200">
      <Path d="M30 200 C26 150 34 90 30 20" stroke={color} strokeWidth={2.4} fill="none" />
      {leaves.map((l, i) => (
        <G key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r})`}>
          <Path
            d={l.flip ? 'M0 0 C6 -8 22 -8 28 0 C22 8 6 8 0 0 Z' : 'M0 0 C-6 -8 -22 -8 -28 0 C-22 8 -6 8 0 0 Z'}
            fill={color}
          />
        </G>
      ))}
    </Svg>
  );
}

function SwayingBranch({
  style,
  height,
  duration,
  delay,
  flip,
}: {
  style: object;
  height: number;
  duration: number;
  delay?: number;
  flip?: boolean;
}) {
  const v = useLoop(duration, delay);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '5deg'] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.abs, style, { transform: [{ scaleX: flip ? -1 : 1 }, { rotate }] }]}
    >
      <LeafBranch height={height} color={AuthPalette.sage} />
    </Animated.View>
  );
}

function DriftIcon({
  Icon,
  style,
  size,
  duration,
  delay,
}: {
  Icon: any;
  style: object;
  size: number;
  duration: number;
  delay?: number;
}) {
  const v = useLoop(duration, delay);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '8deg'] });
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, style, { transform: [{ translateY }, { rotate }] }]}>
      <Icon size={size} color={AuthPalette.sage} strokeWidth={1.6} opacity={0.45} />
    </Animated.View>
  );
}

/** Fixed, non-interactive decoration layer. Place it first inside the screen root. */
export function AuthBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.blob, { width: 260, height: 260, top: -90, right: -90 }]} />
      <View style={[styles.blob, { width: 200, height: 200, bottom: 60, left: -110 }]} />
      <SwayingBranch style={{ top: 70, right: -14 }} height={190} duration={2600} flip />
      <SwayingBranch style={{ bottom: 120, left: -16 }} height={230} duration={3100} delay={400} />
      <DriftIcon Icon={ShoppingBag} style={{ top: 48, left: 26 }} size={26} duration={2400} />
      <DriftIcon Icon={Tag} style={{ top: 210, left: 14 }} size={22} duration={2900} delay={300} />
      <DriftIcon Icon={Package} style={{ top: 300, right: 18 }} size={24} duration={2700} delay={600} />
      <DriftIcon Icon={Store} style={{ bottom: 40, right: 30 }} size={24} duration={3200} delay={200} />
    </View>
  );
}

// ─── brand mark ─────────────────────────────────────────────────────────

export function BrandMark({ tagline, compact }: { tagline: string; compact?: boolean }) {
  return (
    <View style={styles.brandWrap}>
      <View style={[styles.brandCircle, compact && styles.brandCircleCompact]}>
        <Store size={compact ? 22 : 30} color={AuthPalette.primary} strokeWidth={1.8} />
        <View style={[styles.brandSprig, compact && styles.brandSprigCompact]}>
          <Svg width={compact ? 20 : 26} height={compact ? 20 : 26} viewBox="0 0 26 26">
            <Path d="M3 23 C8 15 14 9 23 3" stroke={AuthPalette.sage} strokeWidth={1.6} fill="none" />
            <Path d="M10 15 C6 13 5 9 6 7 C9 8 11 11 10 15 Z" fill={AuthPalette.sage} />
            <Path d="M15 10 C14 6 16 3 18 2 C19 5 18 8 15 10 Z" fill={AuthPalette.sage} />
            <Path d="M13 13 C17 12 20 13 22 15 C19 17 16 16 13 13 Z" fill={AuthPalette.sage} />
          </Svg>
        </View>
      </View>
      <Text style={[styles.brandName, compact && styles.brandNameCompact]}>REMISE</Text>
      <Text style={[styles.brandTagline, compact && styles.brandTaglineCompact]}>{tagline}</Text>
    </View>
  );
}

/** Heading flanked by little "sparkle" dashes, as in the reference. */
function SparkDashes({ opacity, flip }: { opacity: Animated.AnimatedInterpolation<number>; flip?: boolean }) {
  return (
    <Animated.View style={{ opacity, transform: [{ scaleX: flip ? -1 : 1 }] }}>
      <Svg width={18} height={22} viewBox="0 0 18 22">
        <Path d="M4 3 L10 7" stroke={AuthPalette.sage} strokeWidth={2} strokeLinecap="round" />
        <Path d="M2 11 L12 11" stroke={AuthPalette.sage} strokeWidth={2} strokeLinecap="round" />
        <Path d="M4 19 L10 15" stroke={AuthPalette.sage} strokeWidth={2} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}

export function SparkHeading({
  title,
  subtitle,
  compact,
}: {
  title: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const v = useLoop(1400);
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] });
  return (
    <View style={[styles.headingWrap, compact && styles.headingWrapCompact]}>
      <View style={styles.headingRow}>
        <SparkDashes opacity={opacity} />
        <Text style={[styles.heading, compact && styles.headingCompact]}>{title}</Text>
        <SparkDashes opacity={opacity} flip />
      </View>
      {subtitle ? (
        <Text style={[styles.subheading, compact && styles.subheadingCompact]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

// ─── mascot ─────────────────────────────────────────────────────────────

const SKIN = '#FFDCC8';
const HAIR = '#6E4630';
const HAIR_LIGHT = '#82573D';
const HOODIE = '#0FA3B1';
const HOODIE_DARK = '#0D9488';

/**
 * Shop-keeper character that peeks over the top edge of the form card.
 * Bobs gently, blinks every few seconds and waves.
 * The bottom ~14% of its height is meant to overlap the card.
 */
export function Mascot({ width = 200 }: { width?: number }) {
  const height = (width * 150) / 220;
  const bob = useLoop(1800);
  const wave = useLoop(500);
  const blink = useRef(new Animated.Value(1)).current;
  const reduce = useReduceMotion();

  useEffect(() => {
    if (reduce) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(2800),
        Animated.timing(blink, { toValue: 0.1, duration: 90, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.delay(180),
        Animated.timing(blink, { toValue: 0.1, duration: 90, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [blink, reduce]);

  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [2, -4] });
  const waveRotate = wave.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '16deg'] });
  const handSize = width * 0.17;

  return (
    <View style={{ width, height }} pointerEvents="none">
      <Animated.View style={{ width, height, transform: [{ translateY }] }}>
        <Svg width={width} height={height} viewBox="0 0 220 150">
          {/* hair back + bun */}
          <Circle cx={110} cy={22} r={17} fill={HAIR} />
          <Ellipse cx={110} cy={74} rx={50} ry={48} fill={HAIR} />
          {/* hoodie body */}
          <Path d="M32 150 C32 116 62 102 110 102 C158 102 188 116 188 150 Z" fill={HOODIE} />
          <Path d="M80 104 C90 118 130 118 140 104 C130 110 90 110 80 104 Z" fill={HOODIE_DARK} />
          {/* name badge */}
          <Circle cx={142} cy={128} r={8} fill="#FFFFFF" />
          <SvgText x={142} y={131.5} fontSize={10} fontWeight="bold" fill={AuthPalette.primary} textAnchor="middle">
            R
          </SvgText>
          {/* neck + face */}
          <Rect x={100} y={96} width={20} height={12} rx={6} fill={SKIN} />
          <Ellipse cx={110} cy={72} rx={38} ry={36} fill={SKIN} />
          {/* fringe */}
          <Path
            d="M71 70 C68 42 90 30 112 32 C136 33 154 48 149 72 C142 54 128 48 114 52 C102 44 84 52 71 70 Z"
            fill={HAIR_LIGHT}
          />
          {/* brows */}
          <Path d="M88 62 Q95 58 102 62" stroke={HAIR} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          <Path d="M118 62 Q125 58 132 62" stroke={HAIR} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          {/* blush + smile */}
          <Ellipse cx={88} cy={86} rx={7} ry={4} fill="#FFB0A3" opacity={0.75} />
          <Ellipse cx={132} cy={86} rx={7} ry={4} fill="#FFB0A3" opacity={0.75} />
          <Path d="M101 87 Q110 99 119 87 Z" fill="#C2504A" />
          <Path d="M105 91 Q110 96 115 91 Q110 93 105 91 Z" fill="#F08C84" />
          {/* arms resting on the card edge */}
          <Path d="M36 150 C40 132 62 126 92 134 L94 150 Z" fill={HOODIE_DARK} />
          <Path d="M184 150 C180 132 158 126 128 134 L126 150 Z" fill={HOODIE_DARK} />
          <Ellipse cx={96} cy={142} rx={13} ry={9} fill={SKIN} />
          <Ellipse cx={124} cy={142} rx={13} ry={9} fill={SKIN} />
          <Path d="M90 140 L90 146 M96 139 L96 147 M102 140 L102 146" stroke="#F2BFA6" strokeWidth={1.4} strokeLinecap="round" />
          <Path d="M118 140 L118 146 M124 139 L124 147 M130 140 L130 146" stroke="#F2BFA6" strokeWidth={1.4} strokeLinecap="round" />
        </Svg>

        {/* eyes (blink layer; scaleY pivots at the vertical centre = eye line) */}
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scaleY: blink }] }]}>
          <Svg width={width} height={height} viewBox="0 0 220 150">
            <Ellipse cx={96} cy={75} rx={4.6} ry={6} fill="#3A2A22" />
            <Ellipse cx={124} cy={75} rx={4.6} ry={6} fill="#3A2A22" />
            <Circle cx={97.6} cy={72.8} r={1.6} fill="#FFFFFF" />
            <Circle cx={125.6} cy={72.8} r={1.6} fill="#FFFFFF" />
          </Svg>
        </Animated.View>

        {/* waving hand: the wrapper is twice the hand's height so the
            rotation pivots at the wrist (the wrapper's centre). */}
        <Animated.View
          style={{
            position: 'absolute',
            left: width * 0.8,
            top: height * 0.3 - handSize,
            width: handSize,
            height: handSize * 2,
            transform: [{ rotate: waveRotate }],
          }}
        >
          <Svg width={handSize} height={handSize} viewBox="0 0 40 40">
            <Path d="M14 40 L14 30 L26 30 L26 40 Z" fill={HOODIE_DARK} />
            <Ellipse cx={20} cy={20} rx={11} ry={12} fill={SKIN} />
            <Ellipse cx={8.5} cy={21} rx={3.5} ry={6} fill={SKIN} transform="rotate(-30 8.5 21)" />
            <Path d="M16 10 L16 18 M20 9 L20 18 M24 10 L24 18" stroke="#F2BFA6" strokeWidth={1.4} strokeLinecap="round" />
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

// ─── forgot-password illustration ───────────────────────────────────────

function Ripple({ size, delay }: { size: number; delay: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 2400, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v, delay, reduce]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ripple,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.35] }) }],
        },
      ]}
    />
  );
}

/**
 * Envelope with a letter that rises in and out of it. While waiting the
 * letter carries a red lock and a key swings beside it; once the link is
 * sent (`sent`) the letter shows a check and a paper plane drifts away.
 */
export function ResetMailIllustration({ sent, width = 190 }: { sent?: boolean; width?: number }) {
  const height = (width * 160) / 200;
  const rise = useLoop(1500);
  const swing = useLoop(900, 200);
  const letterY = rise.interpolate({ inputRange: [0, 1], outputRange: [10, -8] });
  const keyRotate = swing.interpolate({ inputRange: [0, 1], outputRange: ['-18deg', '18deg'] });
  const planeX = swing.interpolate({ inputRange: [0, 1], outputRange: [-6, 10] });
  const planeY = swing.interpolate({ inputRange: [0, 1], outputRange: [6, -10] });
  const layer = { position: 'absolute' as const, left: 0, top: 0, width, height };
  const circle = width * 1.02;

  return (
    <View style={[styles.illusWrap, { width: circle, height: circle * 0.86 }]} pointerEvents="none">
      <Ripple size={circle * 0.82} delay={0} />
      <Ripple size={circle * 0.82} delay={1200} />
      <View style={[styles.illusDisc, { width: circle * 0.82, height: circle * 0.82, borderRadius: circle }]} />

      <View style={{ width, height }}>
        {/* envelope back */}
        <Svg style={layer} width={width} height={height} viewBox="0 0 200 160">
          <Rect x={30} y={62} width={140} height={90} rx={12} fill="#BFE5E8" />
          <Path d="M30 74 L100 30 L170 74 Z" fill="#9ED8DD" />
        </Svg>

        {/* letter, rising in and out */}
        <Animated.View style={[layer, { transform: [{ translateY: letterY }] }]}>
          <Svg width={width} height={height} viewBox="0 0 200 160">
            <Rect x={50} y={34} width={100} height={92} rx={8} fill="#FFFFFF" stroke="#BBD5DA" strokeWidth={1.5} />
            {sent ? (
              <G>
                <Circle cx={100} cy={64} r={15} fill={AuthPalette.sage} />
                <Path d="M93 64 L98 69 L108 59" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </G>
            ) : (
              <G>
                <Path d="M93 60 V54 a7 7 0 0 1 14 0 V60" stroke={AuthPalette.primary} strokeWidth={3} fill="none" />
                <Rect x={88} y={59} width={24} height={20} rx={4} fill={AuthPalette.primary} />
                <Circle cx={100} cy={67} r={2.6} fill="#FFFFFF" />
                <Rect x={99} y={68} width={2} height={5} rx={1} fill="#FFFFFF" />
              </G>
            )}
            <Rect x={66} y={90} width={68} height={5} rx={2.5} fill="#E3EEEF" />
            <Rect x={74} y={101} width={52} height={5} rx={2.5} fill="#E3EEEF" />
          </Svg>
        </Animated.View>

        {/* envelope front pocket */}
        <Svg style={layer} width={width} height={height} viewBox="0 0 200 160">
          <Path d="M30 90 L100 126 L170 90 V140 a12 12 0 0 1 -12 12 H42 a12 12 0 0 1 -12 -12 Z" fill={AuthPalette.sage} />
          <Path d="M34 148 L88 118 M166 148 L112 118" stroke="#0D9488" strokeWidth={2} strokeLinecap="round" />
          <Circle cx={100} cy={128} r={9} fill="#FFFFFF" />
          <SvgText x={100} y={132} fontSize={11} fontWeight="bold" fill={AuthPalette.primary} textAnchor="middle">
            R
          </SvgText>
        </Svg>

        {sent ? (
          <Animated.View
            style={[styles.illusBadge, { right: -4, top: 4, transform: [{ translateX: planeX }, { translateY: planeY }] }]}
          >
            <Send size={22} color={AuthPalette.sage} strokeWidth={2} />
          </Animated.View>
        ) : (
          <Animated.View style={[styles.illusBadge, { right: -6, top: 10, transform: [{ rotate: keyRotate }] }]}>
            <KeyRound size={22} color={AuthPalette.primary} strokeWidth={2} />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

// ─── OTP verification illustration ──────────────────────────────────────

function TypingDot({ delay }: { delay: number }) {
  const v = useLoop(420, delay);
  return (
    <Animated.View
      style={[
        styles.typingDot,
        {
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [2, -3] }) }],
        },
      ]}
    />
  );
}

/**
 * Phone receiving a code: a chat bubble with "typing" dots and a red shield
 * that bobs beside it. When `verified`, a teal check pops in on the screen.
 */
export function OtpIllustration({ verified, width = 170 }: { verified?: boolean; width?: number }) {
  const height = (width * 160) / 200;
  const bob = useLoop(1300);
  const pop = useRef(new Animated.Value(verified ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(pop, {
      toValue: verified ? 1 : 0,
      useNativeDriver: true,
      speed: 10,
      bounciness: 14,
    }).start();
  }, [verified, pop]);
  const shieldY = bob.interpolate({ inputRange: [0, 1], outputRange: [4, -6] });
  const phoneY = bob.interpolate({ inputRange: [0, 1], outputRange: [-2, 2] });
  const circle = width * 1.06;
  const k = width / 200;

  return (
    <View style={[styles.illusWrap, { width: circle, height: circle * 0.86 }]} pointerEvents="none">
      <Ripple size={circle * 0.82} delay={0} />
      <Ripple size={circle * 0.82} delay={1200} />
      <View style={[styles.illusDisc, { width: circle * 0.82, height: circle * 0.82, borderRadius: circle }]} />

      <Animated.View style={{ width, height, transform: [{ translateY: phoneY }] }}>
        <Svg width={width} height={height} viewBox="0 0 200 160">
          {/* phone */}
          <Rect x={62} y={8} width={76} height={146} rx={14} fill={AuthPalette.sage} />
          <Rect x={68} y={20} width={64} height={120} rx={6} fill="#FFFFFF" />
          <Rect x={88} y={12} width={24} height={4} rx={2} fill="#0D9488" />
          <Circle cx={100} cy={147} r={3.5} fill="#0D9488" />
          {/* code rows on the screen */}
          <Rect x={76} y={30} width={34} height={5} rx={2.5} fill="#E3EEEF" />
          <Rect x={76} y={40} width={48} height={5} rx={2.5} fill="#E3EEEF" />
          {[0, 1, 2, 3].map(i => (
            <Rect key={i} x={75 + i * 13} y={112} width={11} height={14} rx={3} fill="#FFFFFF" stroke="#BBD5DA" strokeWidth={1.4} />
          ))}
          {[0, 1, 2, 3].map(i => (
            <Circle key={`d${i}`} cx={80.5 + i * 13} cy={119} r={2} fill={AuthPalette.text} />
          ))}
        </Svg>

        {/* chat bubble with typing dots (hidden once verified) */}
        {!verified ? (
          <View style={[styles.otpBubble, { left: 72 * k, top: 56 * k, width: 64 * k, height: 34 * k }]}>
            <TypingDot delay={0} />
            <TypingDot delay={140} />
            <TypingDot delay={280} />
          </View>
        ) : null}

        {/* verified check */}
        <Animated.View
          style={[
            styles.otpCheck,
            {
              left: 80 * k,
              top: 52 * k,
              width: 40 * k,
              height: 40 * k,
              borderRadius: 20 * k,
              opacity: pop,
              transform: [{ scale: pop }],
            },
          ]}
        >
          <Svg width={22 * k} height={22 * k} viewBox="0 0 24 24">
            <Path d="M5 12.5 L10 17.5 L19 7.5" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>

        {/* shield */}
        <Animated.View style={[styles.illusBadge, { right: 6 * k, top: 18 * k, transform: [{ translateY: shieldY }] }]}>
          <Svg width={24} height={24} viewBox="0 0 24 24">
            <Path
              d="M12 2 L20 5 V11 C20 16 16.5 20 12 22 C7.5 20 4 16 4 11 V5 Z"
              fill={verified ? AuthPalette.sage : AuthPalette.primary}
            />
            <Path d="M8.5 12 L11 14.5 L15.5 9.5" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>
        <View style={[styles.illusBadge, { left: 8 * k, bottom: 22 * k }]}>
          <Mail size={20} color={AuthPalette.sage} strokeWidth={2} />
        </View>
      </Animated.View>
    </View>
  );
}

// ─── form controls ──────────────────────────────────────────────────────

interface AuthInputProps extends TextInputProps {
  icon: any;
  error?: string;
  right?: React.ReactNode;
  compact?: boolean;
}

/** Pill input with a round icon badge on the left, as in the reference. */
export function AuthInput({ icon: Icon, error, right, compact, style, onFocus, onBlur, ...rest }: AuthInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.inputBlock, compact && styles.inputBlockCompact]}>
      <View
        style={[
          styles.inputPill,
          compact && styles.inputPillCompact,
          focused && styles.inputPillFocused,
          !!error && styles.inputPillError,
        ]}
      >
        <View style={[styles.inputBadge, compact && styles.inputBadgeCompact, focused && styles.inputBadgeFocused]}>
          <Icon size={compact ? 17 : 19} color="#FFFFFF" strokeWidth={2} />
        </View>
        <TextInput
          {...rest}
          style={[styles.inputText, style]}
          placeholderTextColor={AuthPalette.placeholder}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
        />
        {right ? <View style={styles.inputRight}>{right}</View> : null}
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

/** Primary pill button with a springy press. */
export function AuthButton({
  label,
  onPress,
  loading,
  disabled,
  compact,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) =>
    Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        onPressIn={() => to(0.96)}
        onPressOut={() => to(1)}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          compact && styles.buttonCompact,
          pressed && { backgroundColor: AuthPalette.primaryPressed },
          disabled && { opacity: 0.75 },
        ]}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.buttonText}>{label}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

export function GoogleIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <Path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <Path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <Path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </Svg>
  );
}

export function OrDivider({ label, compact }: { label: string; compact?: boolean }) {
  return (
    <View style={[styles.dividerRow, compact && styles.dividerRowCompact]}>
      <View style={styles.dividerLine} />
      <Text style={styles.dividerText}>{label}</Text>
      <View style={styles.dividerLine} />
    </View>
  );
}

// ─── styles ─────────────────────────────────────────────────────────────

const shadow = Platform.select({
  ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 18 },
  android: { elevation: 3 },
  default: {},
});

export const authStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: AuthPalette.bg },
  scroll: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 36, paddingBottom: 28 },
  cardWrap: { marginTop: 6 },
  // Login fits one screen: content is centred; it scrolls only while the keyboard is open.
  fitScroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 12 },
  cardCompact: { paddingTop: 24, paddingBottom: 16 },
  mascotSlotCompact: { marginBottom: -18 },
  linkRightCompact: { marginTop: -2, marginBottom: 10 },
  googleBtnCompact: { paddingVertical: 11 },
  switchRowCompact: { marginTop: 12 },
  card: {
    backgroundColor: AuthPalette.card,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 22,
    borderWidth: 1,
    borderColor: AuthPalette.border,
    ...shadow,
  },
  mascotSlot: { alignItems: 'center', marginBottom: -22, zIndex: 10, elevation: 10 },
  errorBox: {
    color: AuthPalette.danger,
    backgroundColor: AuthPalette.dangerBg,
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 14,
  },
  successBox: {
    color: '#0F766E',
    backgroundColor: AuthPalette.sageLight,
    borderColor: '#BBD5DA',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 14,
  },
  linkCenter: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, paddingVertical: 4 },
  linkRight: { alignSelf: 'flex-end', marginTop: -4, marginBottom: 16, paddingVertical: 4 },
  linkText: { color: '#0F766E', fontSize: 13, fontWeight: '600' },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: AuthPalette.border,
    paddingVertical: 13,
    ...shadow,
  },
  googleBtnText: { color: AuthPalette.text, fontSize: 15, fontWeight: '600' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 18,
  },
  switchPrompt: { color: AuthPalette.muted, fontSize: 14 },
  switchLink: { color: AuthPalette.primary, fontSize: 14, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 28,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    ...shadow,
  },
  modalIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: AuthPalette.sageSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: { color: AuthPalette.heading, fontSize: 22, fontWeight: '800', marginBottom: 8 },
  modalSubtitle: { color: AuthPalette.muted, fontSize: 14, textAlign: 'center', lineHeight: 20 },
});

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  illusWrap: { alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  illusDisc: { position: 'absolute', backgroundColor: AuthPalette.sageLight },
  ripple: { position: 'absolute', borderWidth: 2, borderColor: AuthPalette.sage },
  typingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: AuthPalette.sage, marginHorizontal: 2.5 },
  otpBubble: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AuthPalette.sageLight,
    borderRadius: 12,
    borderBottomLeftRadius: 3,
  },
  otpCheck: { position: 'absolute', backgroundColor: AuthPalette.sage, alignItems: 'center', justifyContent: 'center' },
  illusBadge: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: AuthPalette.border,
  },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: AuthPalette.sageSoft },
  brandWrap: { alignItems: 'center' },
  brandCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: AuthPalette.sage,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandSprig: { position: 'absolute', top: -10, right: -12 },
  brandCircleCompact: { width: 48, height: 48, borderRadius: 24 },
  brandSprigCompact: { top: -8, right: -10 },
  brandName: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 6,
    color: AuthPalette.primary,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif' }),
  },
  brandTagline: { fontSize: 13, color: AuthPalette.muted, letterSpacing: 0.6, marginTop: 2 },
  brandNameCompact: { marginTop: 4, fontSize: 22, letterSpacing: 5 },
  brandTaglineCompact: { fontSize: 12, marginTop: 0 },
  headingWrap: { alignItems: 'center', marginTop: 14 },
  headingWrapCompact: { marginTop: 8 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heading: { fontSize: 26, fontWeight: '800', color: AuthPalette.heading },
  subheading: { fontSize: 14, color: AuthPalette.muted, marginTop: 4, textAlign: 'center' },
  headingCompact: { fontSize: 22 },
  subheadingCompact: { fontSize: 13, marginTop: 2 },
  inputBlock: { marginBottom: 14 },
  inputBlockCompact: { marginBottom: 10 },
  inputPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AuthPalette.inputBg,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: 'transparent',
    minHeight: 54,
    paddingLeft: 4,
    paddingRight: 6,
  },
  inputPillCompact: { minHeight: 48 },
  inputPillFocused: { borderColor: AuthPalette.sage, backgroundColor: '#FFFFFF' },
  inputPillError: { borderColor: AuthPalette.danger },
  inputBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: AuthPalette.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputBadgeCompact: { width: 40, height: 40, borderRadius: 20 },
  inputBadgeFocused: { backgroundColor: AuthPalette.primary },
  inputText: {
    flex: 1,
    fontSize: 15,
    color: AuthPalette.text,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
  },
  inputRight: { paddingHorizontal: 8 },
  fieldError: { color: AuthPalette.danger, fontSize: 12, marginTop: 5, marginLeft: 18 },
  button: {
    backgroundColor: AuthPalette.primary,
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: AuthPalette.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10 },
      android: { elevation: 4 },
      default: {},
    }),
  },
  buttonCompact: { paddingVertical: 13 },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700', letterSpacing: 0.4 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 18, gap: 10 },
  dividerRowCompact: { marginVertical: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: AuthPalette.border },
  dividerText: { color: AuthPalette.muted, fontSize: 13 },
});
