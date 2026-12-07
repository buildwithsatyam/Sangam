import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Check, Lock, Mail, Phone, ShieldCheck, Users } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { LanguageSwitchPill, SangamLogoMark } from '../components/SangamLogo';
import { PrimaryButton, SecondaryButton } from '../components/UIPrimitives';
import { emailSchema, indianMobileSchema } from '../utils/validation';

export function SignInScreen({
  onOtpRequested,
}: {
  onOtpRequested: (identifier: string, mode: 'mobile' | 'email') => void;
}) {
  const { t } = useApp();
  const [mode, setMode] = useState<'mobile' | 'email'>('mobile');
  const [value, setValue] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [error, setError] = useState('');

  const handleGetOtp = () => {
    setError('');
    if (!acceptedTerms) {
      setError('Please accept the Terms of Use and Privacy Policy.');
      return;
    }
    if (mode === 'mobile') {
      const parsed = indianMobileSchema.safeParse(value);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Invalid mobile number');
        return;
      }
      onOtpRequested(parsed.data, 'mobile');
    } else {
      const parsed = emailSchema.safeParse(value);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Invalid email');
        return;
      }
      onOtpRequested(parsed.data, 'email');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Minimal Maroon Top Bar — no extra text */}
      <View style={styles.hero}>
        <View style={styles.heroTopRow}>
          <SangamLogoMark size={36} color={Colors.creamGold} />
          <Text style={styles.brandTitle}>
            {t.appName} <Text style={styles.brandSub}>{t.appSub}</Text>
          </Text>
          <LanguageSwitchPill light />
        </View>
      </View>

      {/* Sign In Sheet */}
      <View style={styles.sheet}>
        <View>
          <Text style={styles.sheetTitle}>{t.auth.title}</Text>
          <Text style={styles.sheetSubtitle}>
            {mode === 'mobile' ? t.auth.subtitleMobile : t.auth.subtitleEmail}
          </Text>

          <View style={[styles.inputBox, error ? styles.inputBoxError : null]}>
            {mode === 'mobile' ? (
              <>
                <View style={styles.countryCode}>
                  <Text style={styles.countryCodeText}>+91</Text>
                </View>
                <View style={styles.dividerV} />
                <TextInput
                  value={value}
                  onChangeText={(txt) => {
                    setValue(txt.replace(/\D/g, '').slice(0, 10));
                    setError('');
                  }}
                  placeholder={t.auth.mobilePlaceholder}
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="phone-pad"
                  maxLength={10}
                  style={styles.textInput}
                />
              </>
            ) : (
              <TextInput
                value={value}
                onChangeText={(txt) => {
                  setValue(txt);
                  setError('');
                }}
                placeholder={t.auth.emailPlaceholder}
                placeholderTextColor={Colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.textInput, { paddingLeft: 14 }]}
              />
            )}
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={styles.termsRow}
            onPress={() => setAcceptedTerms((v) => !v)}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
              {acceptedTerms ? <Check size={12} color="#FFF" /> : null}
            </View>
            <Text style={styles.termsText}>{t.auth.termsConsent}</Text>
          </TouchableOpacity>

          <PrimaryButton title={t.auth.getOtp} onPress={handleGetOtp} />

          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>{t.auth.or}</Text>
            <View style={styles.orLine} />
          </View>

          <SecondaryButton
            title={mode === 'mobile' ? t.auth.continueEmail : t.auth.continueMobile}
            icon={
              mode === 'mobile' ? (
                <Mail size={17} color={Colors.crimsonPrimary} />
              ) : (
                <Phone size={17} color={Colors.crimsonPrimary} />
              )
            }
            onPress={() => {
              setMode(mode === 'mobile' ? 'email' : 'mobile');
              setValue('');
              setError('');
            }}
          />
        </View>

        {/* Bottom Trust Badges */}
        <View style={styles.badgesRow}>
          <View style={styles.badgeItem}>
            <ShieldCheck size={22} color={Colors.crimsonPrimary} />
            <Text style={styles.badgeLabel}>{t.auth.badgeVerified}</Text>
          </View>
          <View style={styles.badgeSep} />
          <View style={styles.badgeItem}>
            <Users size={22} color={Colors.crimsonPrimary} />
            <Text style={styles.badgeLabel}>{t.auth.badgeCommunity}</Text>
          </View>
          <View style={styles.badgeSep} />
          <View style={styles.badgeItem}>
            <Lock size={22} color={Colors.crimsonPrimary} />
            <Text style={styles.badgeLabel}>{t.auth.badgeSafe}</Text>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.maroonHero,
  },
  hero: {
    paddingTop: 46,
    paddingHorizontal: Spacing.xl,
    paddingBottom: 18,
    backgroundColor: Colors.maroonHero,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandTitle: {
    flex: 1,
    marginLeft: 10,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textOnDark,
  },
  brandSub: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.creamGold,
  },
  sheet: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radii.sheet,
    borderTopRightRadius: Radii.sheet,
    paddingHorizontal: Spacing.xl,
    paddingTop: 26,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  sheetSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  inputBox: {
    minHeight: 50,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputBoxError: {
    borderColor: Colors.danger,
  },
  countryCode: {
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  countryCodeText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  dividerV: {
    width: 1,
    height: 22,
    backgroundColor: Colors.border,
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 12,
    fontSize: 15,
    color: Colors.textPrimary,
    minHeight: 48,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 12,
    marginTop: 4,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 16,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.crimsonPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: Colors.crimsonPrimary,
  },
  termsText: {
    flex: 1,
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 15,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  orText: {
    marginHorizontal: 10,
    fontSize: 12,
    color: Colors.textMuted,
  },
  badgesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
  },
  badgeItem: {
    flex: 1,
    alignItems: 'center',
  },
  badgeSep: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
  },
  badgeLabel: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 14,
  },
});
