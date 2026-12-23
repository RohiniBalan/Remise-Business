/**
 * "Change Mobile Number" flow (all roles) — mirrors web
 * client/app/components-main/ChangeContactModal.tsx.
 *   1. confirmation  → 2. new mobile + new email  → 3. both OTPs (+ password
 *   for Google-only accounts)  → caller signs the user out.
 * The account is identified only by the session token. All text comes from
 * i18n/contactChangeTranslations.ts.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AlertTriangle, KeyRound, ShieldCheck } from 'lucide-react-native';
import { authApi } from '../../api/authApi';
import { useTheme } from '../../context/ThemeContext';
import { CustomerColors } from '../../styles/theme';
import {
  useTranslation,
  getContactChangeTranslations,
  formatContactChangeText as fmtText,
  contactChangeErrorText,
} from '../../i18n';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const RESTART_CODES = ['OTP_EXPIRED', 'NO_PENDING_REQUEST', 'TOO_MANY_ATTEMPTS', 'RESEND_LIMIT', 'ACCOUNT_CHANGED'];

type Step = 'confirm' | 'details' | 'otp';
type Busy = null | 'request' | 'verify' | 'resend-email' | 'resend-mobile';
type Pending = {
  maskedEmail: string;
  maskedMobile: string;
  expiresInSeconds: number;
  attemptsLeft: number;
  emailResendsLeft: number;
  mobileResendsLeft: number;
  emailResendInSeconds: number;
  mobileResendInSeconds: number;
  requiresPassword?: boolean;
};
type Errors = {
  newMobile?: string; newEmail?: string; emailOtp?: string; mobileOtp?: string;
  newPassword?: string; confirmPassword?: string; form?: string;
};
export type ContactChangeResult = { email: string; role?: string; passwordSet?: boolean };

const tenDigits = (v: string) => {
  const d = (v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  return d;
};

export default function ChangeContactModal({
  visible,
  onClose,
  currentEmail,
  currentMobile,
  usesGoogleSignIn,
  onChanged,
  onSessionExpired,
}: {
  visible: boolean;
  onClose: () => void;
  currentEmail: string;
  currentMobile: string;
  usesGoogleSignIn?: boolean;
  onChanged: (result: ContactChangeResult) => void;
  onSessionExpired?: () => void;
}) {
  const { isDark } = useTheme();
  const { language } = useTranslation();
  const tr = useMemo(() => getContactChangeTranslations(language), [language]);
  const styles = useMemo(() => getStyles(isDark), [isDark]);

  const [step, setStep] = useState<Step>('confirm');
  const [newMobile, setNewMobile] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState<Busy>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [now, setNow] = useState(Date.now());
  const pendingAt = useRef(Date.now());
  const inFlight = useRef(false); // blocks double taps within the same frame
  const done = useRef(false);

  useEffect(() => {
    if (visible) {
      setStep('confirm');
      setNewMobile('');
      setNewEmail('');
      setEmailOtp('');
      setMobileOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
      setInfo('');
      setBusy(null);
      setPending(null);
      inFlight.current = false;
      done.current = false;
    }
  }, [visible]);

  useEffect(() => {
    if (!visible || step !== 'otp') return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [visible, step]);

  const elapsed = Math.floor((now - pendingAt.current) / 1000);
  const left = (s: number) => Math.max(0, s - elapsed);
  const expiresIn = pending ? left(pending.expiresInSeconds) : 0;
  const expired = Boolean(pending) && expiresIn === 0;
  const requiresPassword = Boolean(pending?.requiresPassword);

  const run = async (kind: Exclude<Busy, null>, fn: () => Promise<void>) => {
    if (inFlight.current || done.current) return;
    inFlight.current = true;
    setBusy(kind);
    try {
      await fn();
    } finally {
      inFlight.current = false;
      setBusy(null);
    }
  };

  /** Returns the error payload, handling network + expired-session cases. */
  const errData = (err: any): any => {
    if (!err?.response) return { message: tr.errNetwork, network: true };
    if (err.response.status === 401) {
      onSessionExpired?.();
      return { message: tr.errSessionExpired, sessionExpired: true };
    }
    return err.response.data || {};
  };

  const setPendingFrom = (data: Pending) => {
    pendingAt.current = Date.now();
    setNow(Date.now());
    setPending(data);
  };

  const restart = (message: string) => {
    setStep('details');
    setPending(null);
    setEmailOtp('');
    setMobileOtp('');
    setErrors({ form: message });
  };

  const close = () => {
    if (busy) return;
    if (step === 'otp') authApi.cancelContactChange().catch(() => {});
    onClose();
  };

  const submitDetails = () => {
    const e: Errors = {};
    const m = tenDigits(newMobile);
    const em = newEmail.trim().toLowerCase();
    if (!newMobile.trim()) e.newMobile = tr.errRequiredMobile;
    else if (!/^[6-9]\d{9}$/.test(m)) e.newMobile = tr.errInvalidMobile;
    else if (currentMobile && m === tenDigits(currentMobile)) e.newMobile = tr.errSameMobile;
    if (!em) e.newEmail = tr.errRequiredEmail;
    else if (!EMAIL_REGEX.test(em)) e.newEmail = tr.errInvalidEmail;
    else if (em === (currentEmail || '').trim().toLowerCase()) e.newEmail = tr.errSameEmail;
    setErrors(e);
    if (Object.keys(e).length) return;

    return run('request', async () => {
      setInfo('');
      try {
        const res = await authApi.requestContactChange(m, em);
        setPendingFrom(res.data.data);
        setEmailOtp('');
        setMobileOtp('');
        setNewPassword('');
        setConfirmPassword('');
        setErrors({});
        setStep('otp');
      } catch (err: any) {
        const d = errData(err);
        if (d.sessionExpired || d.network) return setErrors({ form: d.message });
        const msg = contactChangeErrorText(tr, d);
        if (d.field === 'newMobile' || d.field === 'newEmail') setErrors({ [d.field]: msg });
        else setErrors({ form: msg });
      }
    });
  };

  const resend = (channel: 'email' | 'mobile') =>
    run(channel === 'email' ? 'resend-email' : 'resend-mobile', async () => {
      setInfo('');
      setErrors({});
      try {
        const res = await authApi.resendContactChangeOtp(channel);
        setPendingFrom(res.data.data);
        setInfo(channel === 'email' ? tr.infoResentEmail : tr.infoResentMobile);
      } catch (err: any) {
        const d = errData(err);
        if (d.sessionExpired || d.network) return setErrors({ form: d.message });
        const msg = contactChangeErrorText(tr, d);
        if (RESTART_CODES.includes(d.code)) restart(msg);
        else setErrors({ form: msg });
      }
    });

  const submitOtps = () => {
    const e: Errors = {};
    if (!/^\d{6}$/.test(emailOtp.trim())) e.emailOtp = tr.errEnterEmailCode;
    if (!/^\d{6}$/.test(mobileOtp.trim())) e.mobileOtp = tr.errEnterMobileCode;
    if (requiresPassword) {
      if (!newPassword) e.newPassword = tr.errPasswordRequired;
      else if (!PASSWORD_REGEX.test(newPassword)) e.newPassword = tr.errPasswordWeak;
      else if (newPassword !== confirmPassword) e.confirmPassword = tr.errPasswordMismatch;
    }
    setErrors(e);
    if (Object.keys(e).length) return;

    return run('verify', async () => {
      setInfo('');
      try {
        const res = await authApi.verifyContactChange(emailOtp.trim(), mobileOtp.trim(), requiresPassword ? newPassword : undefined);
        done.current = true;
        onChanged({
          email: res.data?.data?.email || newEmail.trim().toLowerCase(),
          role: res.data?.data?.role,
          passwordSet: Boolean(res.data?.data?.passwordSet),
        });
      } catch (err: any) {
        const d = errData(err);
        if (d.sessionExpired || d.network) return setErrors({ form: d.message });
        const msg = contactChangeErrorText(tr, d);
        if (d.code === 'INVALID_OTP') {
          setErrors({
            emailOtp: d.emailOtpValid === false ? tr.errIncorrectCode : undefined,
            mobileOtp: d.mobileOtpValid === false ? tr.errIncorrectCode : undefined,
            form: msg,
          });
          if (pending && typeof d.attemptsLeft === 'number') setPending({ ...pending, attemptsLeft: d.attemptsLeft });
        } else if (d.field === 'newPassword') {
          setErrors({ newPassword: msg });
        } else if (RESTART_CODES.includes(d.code)) {
          restart(msg);
        } else if (d.field === 'newEmail' || d.field === 'newMobile') {
          setStep('details');
          setPending(null);
          setErrors({ [d.field]: msg });
        } else {
          setErrors({ form: msg });
        }
      }
    });
  };

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const placeholderColor = isDark ? CustomerColors.placeholderDark : CustomerColors.placeholder;

  const resendWait = (channel: 'email' | 'mobile') =>
    pending ? left(channel === 'email' ? pending.emailResendInSeconds : pending.mobileResendInSeconds) : 0;
  const resendLabel = (channel: 'email' | 'mobile') => {
    const wait = resendWait(channel);
    return wait > 0 ? fmtText(tr.resendIn, { seconds: wait }) : tr.resend;
  };
  const resendDisabled = (channel: 'email' | 'mobile') =>
    !!busy || expired || !pending || resendWait(channel) > 0 ||
    (channel === 'email' ? pending.emailResendsLeft : pending.mobileResendsLeft) === 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={close}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handle} />
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {step === 'confirm' ? (
                <>
                  <View style={[styles.iconWrap, styles.iconWarn]}>
                    <AlertTriangle size={26} color={CustomerColors.warning} />
                  </View>
                  <Text style={styles.title}>{tr.confirmTitle}</Text>
                  <Text style={styles.subtitle}>{tr.confirmMessage}</Text>
                  <View style={styles.row}>
                    <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={onClose}>
                      <Text style={styles.btnGhostText}>{tr.cancel}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={() => setStep('details')}>
                      <Text style={styles.btnPrimaryText}>{tr.ok}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : step === 'details' ? (
                <>
                  <View style={styles.iconWrap}><ShieldCheck size={26} color={CustomerColors.teal600} /></View>
                  <Text style={styles.title}>{tr.detailsTitle}</Text>
                  <Text style={styles.subtitle}>{tr.detailsSubtitle}</Text>

                  <View style={styles.currentBox}>
                    <Text style={styles.currentText}>{tr.currentMobile}: <Text style={styles.bold}>{currentMobile || tr.notSet}</Text></Text>
                    <Text style={styles.currentText} numberOfLines={1}>{tr.currentEmail}: <Text style={styles.bold}>{currentEmail}</Text></Text>
                  </View>

                  <Text style={styles.label}>{tr.newMobileLabel} *</Text>
                  <TextInput
                    style={[styles.input, errors.newMobile ? styles.inputError : null]}
                    value={newMobile}
                    onChangeText={v => { setNewMobile(v); if (errors.newMobile) setErrors(p => ({ ...p, newMobile: undefined })); }}
                    placeholder={tr.newMobilePlaceholder}
                    placeholderTextColor={placeholderColor}
                    keyboardType="phone-pad"
                    maxLength={14}
                    editable={!busy}
                  />
                  {errors.newMobile ? <Text style={styles.error}>{errors.newMobile}</Text> : null}

                  <Text style={[styles.label, { marginTop: 12 }]}>{tr.newEmailLabel} *</Text>
                  <TextInput
                    style={[styles.input, errors.newEmail ? styles.inputError : null]}
                    value={newEmail}
                    onChangeText={v => { setNewEmail(v); if (errors.newEmail) setErrors(p => ({ ...p, newEmail: undefined })); }}
                    placeholder={tr.newEmailPlaceholder}
                    placeholderTextColor={placeholderColor}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!busy}
                  />
                  {errors.newEmail ? <Text style={styles.error}>{errors.newEmail}</Text> : null}

                  {usesGoogleSignIn ? <Text style={styles.note}>{tr.googleNote}</Text> : null}
                  {errors.form ? <Text style={[styles.error, { marginTop: 10 }]}>{errors.form}</Text> : null}

                  <View style={styles.row}>
                    <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={close} disabled={!!busy}>
                      <Text style={styles.btnGhostText}>{tr.cancel}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, styles.btnPrimary, busy ? styles.disabled : null]} onPress={submitDetails} disabled={!!busy}>
                      {busy === 'request' ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.btnPrimaryText}>{tr.sendCodes}</Text>}
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.iconWrap}><ShieldCheck size={26} color={CustomerColors.teal600} /></View>
                  <Text style={styles.title}>{tr.otpTitle}</Text>
                  <Text style={styles.subtitle}>{tr.otpSubtitle}</Text>

                  <Text style={styles.label}>{fmtText(tr.emailCodeLabel, { email: pending?.maskedEmail || '' })}</Text>
                  <View style={styles.otpRow}>
                    <TextInput
                      style={[styles.input, styles.otpInput, errors.emailOtp ? styles.inputError : null]}
                      value={emailOtp}
                      onChangeText={v => { setEmailOtp(v.replace(/\D/g, '')); if (errors.emailOtp) setErrors(p => ({ ...p, emailOtp: undefined })); }}
                      placeholder={tr.codePlaceholder}
                      placeholderTextColor={placeholderColor}
                      keyboardType="number-pad"
                      maxLength={6}
                      textContentType="oneTimeCode"
                      editable={!busy && !expired}
                    />
                    <TouchableOpacity style={[styles.resendBtn, resendDisabled('email') ? styles.disabled : null]} onPress={() => resend('email')} disabled={resendDisabled('email')}>
                      {busy === 'resend-email' ? <ActivityIndicator size="small" color={CustomerColors.teal700} /> : <Text style={styles.resendText}>{resendLabel('email')}</Text>}
                    </TouchableOpacity>
                  </View>
                  {errors.emailOtp ? <Text style={styles.error}>{errors.emailOtp}</Text> : null}

                  <Text style={[styles.label, { marginTop: 12 }]}>{fmtText(tr.mobileCodeLabel, { mobile: pending?.maskedMobile || '' })}</Text>
                  <View style={styles.otpRow}>
                    <TextInput
                      style={[styles.input, styles.otpInput, errors.mobileOtp ? styles.inputError : null]}
                      value={mobileOtp}
                      onChangeText={v => { setMobileOtp(v.replace(/\D/g, '')); if (errors.mobileOtp) setErrors(p => ({ ...p, mobileOtp: undefined })); }}
                      placeholder={tr.codePlaceholder}
                      placeholderTextColor={placeholderColor}
                      keyboardType="number-pad"
                      maxLength={6}
                      editable={!busy && !expired}
                    />
                    <TouchableOpacity style={[styles.resendBtn, resendDisabled('mobile') ? styles.disabled : null]} onPress={() => resend('mobile')} disabled={resendDisabled('mobile')}>
                      {busy === 'resend-mobile' ? <ActivityIndicator size="small" color={CustomerColors.teal700} /> : <Text style={styles.resendText}>{resendLabel('mobile')}</Text>}
                    </TouchableOpacity>
                  </View>
                  {errors.mobileOtp ? <Text style={styles.error}>{errors.mobileOtp}</Text> : null}

                  {requiresPassword ? (
                    <View style={styles.passwordBox}>
                      <View style={styles.passwordHead}>
                        <KeyRound size={16} color={isDark ? '#FBBF24' : '#92400E'} />
                        <Text style={styles.passwordTitle}>{tr.passwordTitle}</Text>
                      </View>
                      <Text style={styles.passwordHint}>{tr.passwordHint}</Text>
                      <Text style={styles.label}>{tr.newPasswordLabel} *</Text>
                      <TextInput
                        style={[styles.input, errors.newPassword ? styles.inputError : null]}
                        value={newPassword}
                        onChangeText={v => { setNewPassword(v); if (errors.newPassword) setErrors(p => ({ ...p, newPassword: undefined })); }}
                        secureTextEntry
                        autoCapitalize="none"
                        textContentType="newPassword"
                        editable={!busy && !expired}
                      />
                      {errors.newPassword ? <Text style={styles.error}>{errors.newPassword}</Text> : null}
                      <Text style={[styles.label, { marginTop: 10 }]}>{tr.confirmPasswordLabel} *</Text>
                      <TextInput
                        style={[styles.input, errors.confirmPassword ? styles.inputError : null]}
                        value={confirmPassword}
                        onChangeText={v => { setConfirmPassword(v); if (errors.confirmPassword) setErrors(p => ({ ...p, confirmPassword: undefined })); }}
                        secureTextEntry
                        autoCapitalize="none"
                        textContentType="newPassword"
                        editable={!busy && !expired}
                      />
                      {errors.confirmPassword ? <Text style={styles.error}>{errors.confirmPassword}</Text> : null}
                      <Text style={styles.hint}>{tr.passwordRule}</Text>
                    </View>
                  ) : null}

                  <Text style={[styles.hint, expired ? styles.errorStrong : null]}>
                    {expired ? tr.expired : fmtText(tr.expiresIn, { time: fmtTime(expiresIn) })}
                    {pending && !expired ? ` ${fmtText(tr.attemptsLeft, { count: pending.attemptsLeft })}` : ''}
                  </Text>
                  {info ? <Text style={styles.info}>{info}</Text> : null}
                  {errors.form ? <Text style={styles.error}>{errors.form}</Text> : null}

                  <View style={styles.row}>
                    <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => { setStep('details'); setErrors({}); setInfo(''); }} disabled={!!busy}>
                      <Text style={styles.btnGhostText}>{tr.back}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, styles.btnPrimary, busy || expired ? styles.disabled : null]} onPress={submitOtps} disabled={!!busy || expired}>
                      {busy === 'verify' ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.btnPrimaryText}>{tr.verifyUpdate}</Text>}
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: isDark ? '#111827' : CustomerColors.white,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 28,
      maxHeight: '92%',
    },
    handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: isDark ? '#374151' : '#E5E7EB', marginBottom: 14 },
    iconWrap: {
      alignSelf: 'center', width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
      backgroundColor: isDark ? 'rgba(13,148,136,0.18)' : CustomerColors.mint, marginBottom: 12,
    },
    iconWarn: { backgroundColor: isDark ? 'rgba(217,119,6,0.18)' : CustomerColors.warningBg },
    title: { fontSize: 18, fontWeight: '800', textAlign: 'center', color: isDark ? '#F9FAFB' : CustomerColors.black, marginBottom: 6 },
    subtitle: { fontSize: 13, lineHeight: 19, textAlign: 'center', color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, marginBottom: 16 },
    currentBox: {
      borderRadius: 12, borderWidth: 1, borderColor: isDark ? '#374151' : CustomerColors.border,
      backgroundColor: isDark ? '#1F2937' : '#F9FAFB', padding: 12, marginBottom: 14, gap: 4,
    },
    currentText: { fontSize: 12, color: isDark ? '#D1D5DB' : '#4B5563' },
    bold: { fontWeight: '700' },
    label: { fontSize: 12, fontWeight: '700', color: isDark ? '#D1D5DB' : '#4B5563', marginBottom: 6 },
    input: {
      borderWidth: 1, borderColor: isDark ? '#374151' : CustomerColors.steelBorder, borderRadius: 12,
      paddingHorizontal: 14, paddingVertical: 11, fontSize: 14,
      color: isDark ? '#F9FAFB' : CustomerColors.black, backgroundColor: isDark ? '#1F2937' : CustomerColors.white,
    },
    inputError: { borderColor: CustomerColors.danger },
    otpRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    otpInput: { flex: 1, letterSpacing: 4, fontWeight: '700' },
    resendBtn: {
      paddingHorizontal: 12, paddingVertical: 11, borderRadius: 12, borderWidth: 1,
      borderColor: isDark ? '#115e59' : '#99F6E4', minWidth: 92, alignItems: 'center',
    },
    resendText: { fontSize: 12, fontWeight: '700', color: isDark ? '#5EEAD4' : CustomerColors.teal700, textAlign: 'center' },
    error: { fontSize: 12, color: CustomerColors.danger, marginTop: 4, fontWeight: '600' },
    errorStrong: { color: CustomerColors.danger, fontWeight: '700' },
    hint: { fontSize: 12, color: isDark ? '#9CA3AF' : CustomerColors.textSecondary, marginTop: 12 },
    info: { fontSize: 12, color: isDark ? '#5EEAD4' : CustomerColors.teal700, marginTop: 6, fontWeight: '600' },
    note: {
      fontSize: 12, lineHeight: 17, marginTop: 12, padding: 10, borderRadius: 10,
      color: isDark ? '#FBBF24' : '#92400E', backgroundColor: isDark ? 'rgba(217,119,6,0.15)' : CustomerColors.warningBg,
    },
    passwordBox: {
      marginTop: 16, padding: 12, borderRadius: 12, borderWidth: 1,
      borderColor: isDark ? 'rgba(217,119,6,0.4)' : '#FDE68A', backgroundColor: isDark ? 'rgba(217,119,6,0.10)' : CustomerColors.warningBg,
    },
    passwordHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    passwordTitle: { fontSize: 14, fontWeight: '800', color: isDark ? '#FBBF24' : '#92400E' },
    passwordHint: { fontSize: 12, lineHeight: 17, color: isDark ? '#FCD34D' : '#92400E', marginBottom: 10 },
    row: { flexDirection: 'row', gap: 12, marginTop: 20 },
    btn: { flex: 1, minHeight: 46, paddingHorizontal: 8, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    btnGhost: { borderWidth: 1, borderColor: isDark ? '#374151' : CustomerColors.border, backgroundColor: isDark ? '#1F2937' : CustomerColors.white },
    btnGhostText: { fontSize: 14, fontWeight: '700', color: isDark ? '#E5E7EB' : '#374151', textAlign: 'center' },
    btnPrimary: { backgroundColor: CustomerColors.teal600 },
    btnPrimaryText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
    disabled: { opacity: 0.5 },
  });
