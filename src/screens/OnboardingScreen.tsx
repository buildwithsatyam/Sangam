import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { COMMUNITIES } from '../data/constants';
import { Community, Gender, LookingFor } from '../types/models';
import { calculateAgeFromDob, fullNameSchema } from '../utils/validation';
import { LabeledInput, PrimaryButton, SelectChip } from '../components/UIPrimitives';
import { LanguageSwitchPill } from '../components/SangamLogo';

export function OnboardingScreen() {
  const { t, completeOnboarding } = useApp();
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('1998-06-15');
  const [gender, setGender] = useState<Gender>('male');
  const [lookingFor, setLookingFor] = useState<LookingFor>('bride');
  const [community, setCommunity] = useState<Community>('Bhumihar');
  const [error, setError] = useState('');

  const handleContinue = () => {
    setError('');
    const nameCheck = fullNameSchema.safeParse(fullName);
    if (!nameCheck.success) {
      setError(nameCheck.error.issues[0]?.message ?? 'Invalid name');
      return;
    }
    const age = calculateAgeFromDob(dob);
    if (age === null) {
      setError('Enter valid date of birth in YYYY-MM-DD format.');
      return;
    }
    if (age < 18) {
      setError(t.onboarding.under18Error);
      return;
    }
    if (age > 70) {
      setError('Age must be between 18 and 70.');
      return;
    }
    completeOnboarding({
      fullName: nameCheck.data,
      dob,
      age,
      gender,
      lookingFor,
      community,
    });
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{t.onboarding.title}</Text>
        <LanguageSwitchPill />
      </View>
      <Text style={styles.subtitle}>{t.onboarding.subtitle}</Text>

      <LabeledInput
        label={t.onboarding.fullName}
        value={fullName}
        onChangeText={setFullName}
        placeholder="e.g. Aarav Singh"
      />

      <LabeledInput
        label={t.onboarding.dob}
        value={dob}
        onChangeText={setDob}
        placeholder="YYYY-MM-DD"
      />

      <Text style={styles.sectionLabel}>{t.onboarding.gender}</Text>
      <View style={styles.chipRow}>
        <SelectChip
          label={t.onboarding.male}
          selected={gender === 'male'}
          onPress={() => {
            setGender('male');
            setLookingFor('bride');
          }}
        />
        <SelectChip
          label={t.onboarding.female}
          selected={gender === 'female'}
          onPress={() => {
            setGender('female');
            setLookingFor('groom');
          }}
        />
      </View>

      <Text style={styles.sectionLabel}>{t.onboarding.lookingFor}</Text>
      <View style={styles.chipRow}>
        <SelectChip
          label={t.onboarding.bride}
          selected={lookingFor === 'bride'}
          onPress={() => setLookingFor('bride')}
        />
        <SelectChip
          label={t.onboarding.groom}
          selected={lookingFor === 'groom'}
          onPress={() => setLookingFor('groom')}
        />
      </View>

      <Text style={styles.sectionLabel}>{t.onboarding.community}</Text>
      <View style={styles.chipRow}>
        {COMMUNITIES.map((c) => (
          <SelectChip
            key={c}
            label={t.communities[c]}
            selected={community === c}
            onPress={() => setCommunity(c)}
          />
        ))}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.btnWrap}>
        <PrimaryButton title={t.onboarding.continue} onPress={handleContinue} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingTop: 52,
    paddingHorizontal: Spacing.xl,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 6,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 13,
    marginBottom: 12,
  },
  btnWrap: {
    marginTop: 12,
  },
});
