// Light, animated "no business profile yet" screen in the Remise website
// colours (red → orange). Purely presentational: the caller passes the
// action, so navigation behaviour stays in the navigator.
import React, { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Package, Plus, Sparkles, Tag } from 'lucide-react-native';

const RED = '#FF0000';
const RED_PRESSED = '#E00000';
const ORANGE = '#FF6A1A';
const PEACH = '#FFF1EA';
const BG = '#FFF9F6';

function useLoopValue(duration: number, delay = 0, pingPong = true) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let anim: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then(reduce => {
        if (cancelled || reduce) return;
        const steps: Animated.CompositeAnimation[] = [
          Animated.delay(delay),
          Animated.timing(v, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ];
        steps.push(
          pingPong
            ? Animated.timing(v, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true })
            : Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
        );
        anim = Animated.loop(Animated.sequence(steps));
        anim.start();
      });
    return () => {
      cancelled = true;
      anim?.stop();
    };
  }, [v, duration, delay, pingPong]);
  return v;
}

function PulseRing({ size, delay }: { size: number; delay: number }) {
  const v = useLoopValue(2200, delay, false);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.5] }) }],
        },
      ]}
    />
  );
}

function FloatIcon({ Icon, style, delay }: { Icon: any; style: object; delay: number }) {
  const v = useLoopValue(1600, delay);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.floatIcon,
        style,
        {
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [4, -8] }) },
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-10deg', '10deg'] }) },
          ],
        },
      ]}
    >
      <Icon size={16} color={ORANGE} strokeWidth={2} />
    </Animated.View>
  );
}

export default function NoBusinessProfileView({
  Icon,
  title,
  subtitle,
  buttonLabel,
  onPress,
}: {
  Icon: any;
  title: string;
  subtitle: string;
  buttonLabel: string;
  onPress: () => void;
}) {
  // entrance
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(enter, { toValue: 1, useNativeDriver: true, speed: 8, bounciness: 8 }).start();
  }, [enter]);

  // icon drives along a little road; road dashes scroll; button breathes
  const drive = useLoopValue(900);
  const road = useLoopValue(700, 0, false);
  const breathe = useLoopValue(1400, 600);
  const press = useRef(new Animated.Value(1)).current;
  const pressTo = (to: number) =>
    Animated.spring(press, { toValue: to, useNativeDriver: true, speed: 40, bounciness: 6 }).start();

  const fadeUp = (from: number) => ({
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }],
  });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />
      <View pointerEvents="none" style={[styles.blob, styles.blobTop]} />
      <View pointerEvents="none" style={[styles.blob, styles.blobBottom]} />

      <Animated.View style={[styles.hero, { opacity: enter, transform: [{ scale: enter }] }]}>
        <PulseRing size={150} delay={0} />
        <PulseRing size={150} delay={1100} />
        <View style={styles.disc}>
          <Animated.View
            style={{
              transform: [
                { translateX: drive.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] }) },
                { translateY: drive.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -2, 0] }) },
              ],
            }}
          >
            <View style={styles.iconTile}>
              <Icon size={34} color="#FFFFFF" strokeWidth={2} />
            </View>
          </Animated.View>
          {/* road */}
          <View style={styles.road}>
            <Animated.View
              style={[
                styles.roadDashes,
                { transform: [{ translateX: road.interpolate({ inputRange: [0, 1], outputRange: [0, -18] }) }] },
              ]}
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <View key={i} style={styles.dash} />
              ))}
            </Animated.View>
          </View>
        </View>
        <FloatIcon Icon={Package} style={styles.floatA} delay={0} />
        <FloatIcon Icon={Tag} style={styles.floatB} delay={400} />
        <FloatIcon Icon={Sparkles} style={styles.floatC} delay={800} />
      </Animated.View>

      <Animated.View style={[styles.card, fadeUp(30)]}>
        <View style={styles.accentBar} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <Animated.View
          style={{
            transform: [
              { scale: press },
              { scale: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }) },
            ],
          }}
        >
          <Pressable
            onPress={onPress}
            onPressIn={() => pressTo(0.95)}
            onPressOut={() => pressTo(1)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && { backgroundColor: RED_PRESSED }]}
          >
            <View style={styles.plusBubble}>
              <Plus size={14} color={RED} strokeWidth={3} />
            </View>
            <Text style={styles.buttonText}>{buttonLabel}</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    overflow: 'hidden',
  },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: PEACH },
  blobTop: { width: 280, height: 280, top: -110, right: -100 },
  blobBottom: { width: 220, height: 220, bottom: -80, left: -90 },
  hero: { width: 200, height: 190, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  ring: { position: 'absolute', borderWidth: 2, borderColor: ORANGE },
  disc: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: PEACH,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFD9C7',
  },
  iconTile: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: RED,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 5,
    borderBottomColor: ORANGE,
    shadowColor: RED,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  road: { width: 84, height: 4, marginTop: 10, overflow: 'hidden', borderRadius: 2 },
  roadDashes: { flexDirection: 'row', width: 160 },
  dash: { width: 10, height: 4, borderRadius: 2, backgroundColor: '#FFB899', marginRight: 8 },
  floatIcon: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFE1D3',
  },
  floatA: { top: 14, left: 14 },
  floatB: { top: 30, right: 10 },
  floatC: { bottom: 18, right: 22 },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE7DC',
    shadowColor: '#7C2D12',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  accentBar: { width: 44, height: 5, borderRadius: 3, backgroundColor: ORANGE, marginBottom: 14 },
  title: { fontSize: 21, fontWeight: '800', color: '#111827', textAlign: 'center' },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 22,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: RED,
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 24,
    shadowColor: RED,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  plusBubble: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
});
