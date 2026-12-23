import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Animated,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Eye,
  EyeOff,
  Store,
  Package,
  Home,
  CheckCircle2,
  User,
  Mail,
  Phone,
  Lock,
} from 'lucide-react-native';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import { normalizeAuthErrorMessage, validateSignupForm } from '../../utils/authValidation';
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
  authStyles,
  useEntrance,
} from '../../components/auth/AuthDecor';

type BusinessRole = 'store_owner' | 'whole_saler' | 'home_business';

interface RoleOption {
  value: BusinessRole;
  label: string;
  desc: string;
  icon: any;
}

const BUSINESS_ROLES: RoleOption[] = [
  {
    value: 'store_owner',
    label: 'Store Owner',
    desc: 'Retail store & offline merchant',
    icon: Store,
  },
  {
    value: 'whole_saler',
    label: 'Wholesaler',
    desc: 'Bulk supplier & B2B distributor',
    icon: Package,
  },
  {
    value: 'home_business',
    label: 'Home Business',
    desc: 'Direct-to-consumer & artisan producer',
    icon: Home,
  },
];

// The register page always uses the light design, whatever the app theme is.
export default function BusinessSignupScreen() {
  const navigation = useNavigation<any>();
  const { login } = useAuth();

  const [role, setRole] = useState<BusinessRole>('store_owner');
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [mobilenumber, setMobilenumber] = useState('');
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

  const validate = (): boolean => {
    const errors = validateSignupForm({
      fullname,
      email,
      mobilenumber,
      password,
    });
    setFieldErrors(errors);
    setError('');
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setError('');
    setSubmitting(true);
    try {
      const res = await authApi.register({
        fullname: fullname.trim(),
        email: email.trim(),
        mobilenumber: mobilenumber.replace(/\D/g, ''),
        password,
        role,
      });

      const userData = res.data.data;
      await login(userData, userData.token);
      setSuccessMessage('Business account created! Verification code sent to email & WhatsApp.');
      setShowSuccess(true);
      setTimeout(() => {
        navigation.navigate('VerifyEmail');
      }, 1500);
    } catch (err: any) {
      setError(
        normalizeAuthErrorMessage(err.response?.data?.message || err.message) ||
        'Registration failed. Please check your details.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={authStyles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={AuthPalette.bg} />
      <AuthBackground />

      {/* Success Modal */}
      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={authStyles.modalOverlay}>
          <View style={authStyles.modalCard}>
            <View style={authStyles.modalIconWrap}>
              <CheckCircle2 size={40} color={AuthPalette.primary} />
            </View>
            <Text style={authStyles.modalTitle}>Success!</Text>
            <Text style={authStyles.modalSubtitle}>{successMessage}</Text>
          </View>
        </View>
      </Modal>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={authStyles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={headerAnim}>
            <BrandMark tagline="Partner on Remise" />
            <SparkHeading title="Join Remise" subtitle="Register your business in a minute" />
          </Animated.View>

          <View style={authStyles.cardWrap}>
            <Animated.View style={[authStyles.mascotSlot, mascotAnim]}>
              <Mascot width={180} />
            </Animated.View>

            <Animated.View style={[authStyles.card, cardAnim]}>
              {error ? <Text style={authStyles.errorBox}>{error}</Text> : null}

              {/* Business Role Selector Cards */}
              <Text style={styles.sectionLabel}>Choose your business type</Text>
              <View style={styles.roleList}>
                {BUSINESS_ROLES.map(opt => {
                  const isSelected = role === opt.value;
                  const Icon = opt.icon;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.roleCard, isSelected && styles.roleCardActive]}
                      onPress={() => setRole(opt.value)}
                      activeOpacity={0.8}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <View style={[styles.roleIconBox, isSelected && styles.roleIconBoxActive]}>
                        <Icon size={20} color={isSelected ? '#FFFFFF' : AuthPalette.primary} />
                      </View>
                      <View style={styles.roleContent}>
                        <Text style={[styles.roleTitle, isSelected && styles.roleTitleActive]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.roleDesc}>{opt.desc}</Text>
                      </View>
                      <View style={[styles.radio, isSelected && styles.radioActive]}>
                        {isSelected ? <View style={styles.radioDot} /> : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>Your details</Text>

              <AuthInput
                icon={User}
                placeholder="Owner name"
                value={fullname}
                onChangeText={text => {
                  setFullname(text);
                  if (fieldErrors.fullname) setFieldErrors(prev => ({ ...prev, fullname: '' }));
                }}
                error={fieldErrors.fullname}
              />

              <AuthInput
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
                icon={Phone}
                placeholder="Mobile number"
                value={mobilenumber}
                onChangeText={text => {
                  setMobilenumber(text);
                  if (fieldErrors.mobilenumber)
                    setFieldErrors(prev => ({ ...prev, mobilenumber: '' }));
                }}
                keyboardType="phone-pad"
                maxLength={15}
                error={fieldErrors.mobilenumber}
              />

              <AuthInput
                icon={Lock}
                placeholder="Create a strong password"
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
              {!fieldErrors.password ? (
                <Text style={styles.hint}>Min 8 characters, 1 uppercase, 1 special character</Text>
              ) : null}

              <AuthButton
                label="Create Business Account"
                onPress={handleRegister}
                loading={submitting}
                disabled={submitting}
              />

              <OrDivider label="or register with" />

              <TouchableOpacity
                style={authStyles.googleBtn}
                onPress={() => navigation.navigate('GoogleAuthWebView', { role })}
                activeOpacity={0.8}
              >
                <GoogleIcon size={20} />
                <Text style={authStyles.googleBtnText}>Continue with Google</Text>
              </TouchableOpacity>

              <View style={authStyles.switchRow}>
                <Text style={authStyles.switchPrompt}>Already have a business account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('BusinessLogin')}>
                  <Text style={authStyles.switchLink}>Sign In</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AuthPalette.heading,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  roleList: {
    gap: 10,
    marginBottom: 20,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AuthPalette.inputBg,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: 20,
    padding: 10,
  },
  roleCardActive: {
    backgroundColor: AuthPalette.sageSoft,
    borderColor: AuthPalette.sage,
  },
  roleIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: AuthPalette.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  roleIconBoxActive: {
    backgroundColor: AuthPalette.primary,
  },
  roleContent: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: AuthPalette.text,
  },
  roleTitleActive: {
    color: AuthPalette.heading,
  },
  roleDesc: {
    fontSize: 12,
    color: AuthPalette.muted,
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: AuthPalette.sageLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  radioActive: {
    borderColor: AuthPalette.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: AuthPalette.primary,
  },
  hint: {
    fontSize: 12,
    color: AuthPalette.muted,
    marginTop: -8,
    marginBottom: 16,
    marginLeft: 18,
  },
});
