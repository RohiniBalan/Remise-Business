import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StatusBar,
  Keyboard,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Mail, MessageCircle, RefreshCw } from 'lucide-react-native';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import {
  AuthBackground,
  AuthButton,
  AuthInput,
  AuthPalette,
  OtpIllustration,
  SparkHeading,
  authStyles,
  useEntrance,
} from '../../components/auth/AuthDecor';

export default function VerifyEmailScreen() {
  const navigation = useNavigation<any>();
  const { user, updateUser } = useAuth();
  const [email, setEmail] = useState(user?.email ?? '');
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [success, setSuccess] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // UI only: entrance animations, code-box focus, and fit-on-one-screen
  // behaviour (scrolls only while the keyboard is open).
  const illusAnim = useEntrance(0, 30);
  const headerAnim = useEntrance(200);
  const cardAnim = useEntrance(350, 40);
  const [codeFocused, setCodeFocused] = useState(false);
  const { height: screenHeight } = useWindowDimensions();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    timerRef.current = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [countdown]);

  const handleVerify = async () => {
    const cleanCode = code.trim();
    if (!cleanCode || cleanCode.length < 6) {
      setIsError(true);
      setMessage('Please enter the 6-digit verification code.');
      return;
    }
    setVerifying(true);
    setMessage('');
    setIsError(false);

    try {
      const res = await authApi.verifyEmail(cleanCode, email.trim());
      await updateUser({ isEmailVerified: true });
      setSuccess(true);
      setIsError(false);
      setMessage('Your email has been verified successfully!');
      setTimeout(() => {
        navigation.popToTop();
      }, 1500);
    } catch (err: any) {
      setIsError(true);
      setMessage(err.response?.data?.message || 'Invalid or expired verification code.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setIsError(true);
      setMessage('Enter your email address first.');
      return;
    }
    setSending(true);
    setMessage('');
    try {
      await authApi.resendVerification(email.trim());
      setIsError(false);
      setMessage('New 6-digit verification code sent to your email and WhatsApp.');
      setCountdown(60);
    } catch (err: any) {
      setIsError(true);
      setMessage(err.response?.data?.message || 'Could not send verification code.');
    } finally {
      setSending(false);
    }
  };

  const digits = code.split('');
  const activeIndex = Math.min(code.length, 5);
  const waNumber = user?.mobilenumber
    ? user.mobilenumber.startsWith('+')
      ? user.mobilenumber
      : `+91 ${user.mobilenumber}`
    : '';

  return (
    <View style={authStyles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={AuthPalette.bg} />
      <AuthBackground />
      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={authStyles.fitScroll}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={keyboardOpen}
          bounces={false}
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={illusAnim}>
            <OtpIllustration verified={success} width={screenHeight < 700 ? 130 : 160} />
          </Animated.View>

          <Animated.View style={headerAnim}>
            <SparkHeading
              compact
              title={success ? 'Account Verified!' : 'Verify Your Account'}
              subtitle={
                success
                  ? 'Redirecting to your account...'
                  : 'We sent a 6-digit code to your email and WhatsApp. Enter it below.'
              }
            />
          </Animated.View>

          <Animated.View style={[authStyles.card, authStyles.cardCompact, styles.card, cardAnim]}>
            {!success && (
              <>
                <AuthInput
                  compact
                  icon={Mail}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="you@example.com"
                />

                {waNumber ? (
                  <View style={styles.waChip}>
                    <MessageCircle size={14} color="#0F766E" />
                    <Text style={styles.waChipText}>WhatsApp: {waNumber}</Text>
                  </View>
                ) : null}

                <Text style={styles.label}>Enter 6-digit code</Text>
                {/* Six boxes drawn over one real (invisible) input that takes
                    the taps, the keyboard and SMS autofill. */}
                <View style={styles.otpRow}>
                  {[0, 1, 2, 3, 4, 5].map(i => {
                    const filled = !!digits[i];
                    const active = codeFocused && i === activeIndex && code.length < 6;
                    return (
                      <View
                        key={i}
                        style={[
                          styles.otpBox,
                          filled && styles.otpBoxFilled,
                          active && styles.otpBoxActive,
                          isError && !!message && styles.otpBoxError,
                        ]}
                      >
                        <Text style={styles.otpDigit}>{digits[i] ?? ''}</Text>
                        {active ? <View style={styles.otpCaret} /> : null}
                      </View>
                    );
                  })}
                  <TextInput
                    style={styles.otpHiddenInput}
                    value={code}
                    onChangeText={(val) => setCode(val.replace(/\D/g, '').slice(0, 6))}
                    keyboardType="number-pad"
                    maxLength={6}
                    caretHidden
                    textContentType="oneTimeCode"
                    autoComplete="sms-otp"
                    onFocus={() => setCodeFocused(true)}
                    onBlur={() => setCodeFocused(false)}
                    accessibilityLabel="6-digit verification code"
                  />
                </View>
              </>
            )}

            {message ? (
              <Text style={isError ? authStyles.errorBox : authStyles.successBox}>{message}</Text>
            ) : null}

            {!success && (
              <>
                <AuthButton
                  compact
                  label="Verify Code"
                  onPress={handleVerify}
                  loading={verifying}
                  disabled={verifying || code.trim().length < 6}
                />

                <TouchableOpacity
                  style={[styles.resendBtn, (sending || countdown > 0) && styles.resendBtnDisabled]}
                  onPress={handleResend}
                  disabled={sending || countdown > 0}
                  activeOpacity={0.8}
                >
                  <RefreshCw size={16} color={countdown > 0 ? AuthPalette.muted : '#0F766E'} />
                  <Text style={[styles.resendText, countdown > 0 && styles.resendTextMuted]}>
                    {countdown > 0 ? `Resend code in ${countdown}s` : sending ? 'Sending code…' : 'Resend Verification Code'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.skipLink} onPress={() => navigation.goBack()}>
                  <Text style={styles.skipLinkText}>Continue without verifying</Text>
                </TouchableOpacity>
              </>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  card: { marginTop: 14 },
  waChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: AuthPalette.sageLight,
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
    marginTop: -2,
    marginBottom: 12,
    marginLeft: 6,
  },
  waChipText: { color: '#0F766E', fontSize: 12, fontWeight: '600' },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: AuthPalette.heading,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 6,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  otpBox: {
    width: 44,
    height: 52,
    borderRadius: 14,
    backgroundColor: AuthPalette.inputBg,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: { backgroundColor: '#FFFFFF', borderColor: '#BBD5DA' },
  otpBoxActive: { backgroundColor: '#FFFFFF', borderColor: AuthPalette.sage },
  otpBoxError: { borderColor: AuthPalette.danger },
  otpDigit: { fontSize: 22, fontWeight: '800', color: AuthPalette.text },
  otpCaret: {
    position: 'absolute',
    bottom: 10,
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: AuthPalette.primary,
  },
  otpHiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.011,
    color: 'transparent',
    fontSize: 1,
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: '#BBD5DA',
    backgroundColor: '#FFFFFF',
    paddingVertical: 11,
    marginTop: 12,
  },
  resendBtnDisabled: { borderColor: AuthPalette.border, backgroundColor: AuthPalette.inputBg },
  resendText: { color: '#0F766E', fontWeight: '700', fontSize: 14 },
  resendTextMuted: { color: AuthPalette.muted },
  skipLink: { marginTop: 14, alignItems: 'center', paddingVertical: 4 },
  skipLinkText: { color: AuthPalette.muted, fontSize: 13, textDecorationLine: 'underline' },
});
