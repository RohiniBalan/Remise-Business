import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Animated,
  StatusBar,
  Keyboard,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Eye, EyeOff, Mail, Lock, CheckCircle2 } from 'lucide-react-native';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import { normalizeAuthErrorMessage, validateLoginForm } from '../../utils/authValidation';
import { navigateAfterLogin } from '../../utils/authGuard';
import {
  AuthBackground,
  AuthButton,
  AuthInput,
  AuthPalette,
  BrandMark,
  GoogleIcon,
  Mascot,
  OrDivider,
  SparkHeading,
  authStyles as styles,
  useEntrance,
} from '../../components/auth/AuthDecor';

// The login page always uses the light design, whatever the app theme is.
export default function BusinessLoginScreen() {
  const navigation = useNavigation<any>();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const headerAnim = useEntrance(0);
  const mascotAnim = useEntrance(250, 40);
  const cardAnim = useEntrance(400, 50);

  // Fit on one screen: no scrolling unless the keyboard is open (so a
  // focused field can still be reached). Smaller phones get a smaller mascot.
  const { height: screenHeight } = useWindowDimensions();
  const mascotWidth = screenHeight < 700 ? 120 : 150;
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const validate = (): boolean => {
    const errors = validateLoginForm({ email, password });
    setFieldErrors(errors);
    setError('');
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setError('');
    setSubmitting(true);
    try {
      const res = await authApi.login(email.trim(), password);
      const userData = res.data.data;

      const userRole = (userData?.role ? String(userData.role) : 'user').toLowerCase().trim();
      const isBusinessRole = ['store_owner', 'whole_saler', 'wholesaler', 'home_business'].includes(userRole);

      if (!isBusinessRole) {
        if (['admin', 'superadmin', 'super_admin'].includes(userRole)) {
          setError('Administrator accounts must use the Remise Web Portal (https://remise.digital). Mobile access is not supported.');
        } else {
          setError('This account is a Remise Customer or Delivery Partner account. Please sign in using the Remise Customer app.');
        }
        setSubmitting(false);
        return;
      }

      await login(userData, userData.token);
      setSuccessMessage('Logged in successfully! Opening merchant portal...');
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        navigateAfterLogin(navigation);
      }, 1200);
    } catch (err: any) {
      setError(
        normalizeAuthErrorMessage(err.response?.data?.message || err.message) ||
        'Authentication failed. Please check your credentials.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={AuthPalette.bg} />
      <AuthBackground />

      {/* Success Modal */}
      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWrap}>
              <CheckCircle2 size={40} color={AuthPalette.primary} />
            </View>
            <Text style={styles.modalTitle}>Success!</Text>
            <Text style={styles.modalSubtitle}>{successMessage}</Text>
          </View>
        </View>
      </Modal>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.fitScroll}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={keyboardOpen}
          bounces={false}
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={headerAnim}>
            <BrandMark tagline="Business Partner Portal" compact />
            <SparkHeading title="Welcome Back" subtitle="Sign in to manage your store & orders" compact />
          </Animated.View>

          <View style={styles.cardWrap}>
            <Animated.View style={[styles.mascotSlot, styles.mascotSlotCompact, mascotAnim]}>
              <Mascot width={mascotWidth} />
            </Animated.View>

            <Animated.View style={[styles.card, styles.cardCompact, cardAnim]}>
              {error ? <Text style={styles.errorBox}>{error}</Text> : null}

              <AuthInput
                compact
                icon={Mail}
                placeholder="Business email"
                value={email}
                onChangeText={text => {
                  setEmail(text);
                  if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
                }}
                autoCapitalize="none"
                keyboardType="email-address"
                error={fieldErrors.email}
              />

              <AuthInput
                compact
                icon={Lock}
                placeholder="Password"
                value={password}
                onChangeText={text => {
                  setPassword(text);
                  if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: '' }));
                }}
                secureTextEntry={!showPassword}
                error={fieldErrors.password}
                right={
                  <TouchableOpacity
                    onPress={() => setShowPassword(prev => !prev)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff size={20} color={AuthPalette.primary} />
                    ) : (
                      <Eye size={20} color={AuthPalette.primary} />
                    )}
                  </TouchableOpacity>
                }
              />

              <TouchableOpacity
                style={[styles.linkRight, styles.linkRightCompact]}
                onPress={() => navigation.navigate('ForgotPassword')}
              >
                <Text style={styles.linkText}>Forgot Password?</Text>
              </TouchableOpacity>

              <AuthButton
                label="Login"
                onPress={handleLogin}
                loading={submitting}
                disabled={submitting}
                compact
              />

              <OrDivider label="or continue with" compact />

              <TouchableOpacity
                style={[styles.googleBtn, styles.googleBtnCompact]}
                onPress={() => navigation.navigate('GoogleAuthWebView', { role: 'user' })}
                activeOpacity={0.8}
              >
                <GoogleIcon size={20} />
                <Text style={styles.googleBtnText}>Continue with Google</Text>
              </TouchableOpacity>

              <View style={[styles.switchRow, styles.switchRowCompact]}>
                <Text style={styles.switchPrompt}>New to Remise Business? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('BusinessSignup')}>
                  <Text style={styles.switchLink}>Register Business</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
