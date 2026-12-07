import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { ArrowLeft, Check, CheckCircle2, FileText, ShieldCheck, Upload } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { PrimaryButton, SecondaryButton } from '../components/UIPrimitives';

export function AgeVerificationScreen({ onBack }: { onBack: () => void }) {
  const { currentUser, submitVerification, approveDemoVerification } = useApp();
  const [consent, setConsent] = useState(Boolean(currentUser.consentAccepted));
  const [aadhaarName, setAadhaarName] = useState(currentUser.aadhaarFileName ?? '');
  const [biodataName, setBiodataName] = useState(currentUser.biodataFileName ?? '');
  const [error, setError] = useState('');

  const pickDoc = async (target: 'aadhaar' | 'biodata') => {
    const res = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
    });
    if (!res.canceled && res.assets[0]?.name) {
      if (target === 'aadhaar') setAadhaarName(res.assets[0].name);
      else setBiodataName(res.assets[0].name);
      setError('');
    }
  };

  const handleSubmit = () => {
    setError('');
    if (!consent) {
      setError('Please accept the consent notice before uploading.');
      return;
    }
    if (!aadhaarName || !biodataName) {
      setError('Please upload both your masked Aadhaar and bio data document.');
      return;
    }
    submitVerification(aadhaarName, biodataName);
  };

  const statusSteps = [
    { key: 'submitted', label: 'Submitted' },
    { key: 'in_review', label: 'In Review (within 48h)' },
    { key: 'approved', label: 'Approved (Age Verified Badge)' },
  ];

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Age Verification (18+)</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.noticeCard}>
          <ShieldCheck size={20} color={Colors.crimsonPrimary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.noticeTitle}>Masked Aadhaar & Data Protection</Text>
            <Text style={styles.noticeBody}>
              Mask the first 8 digits of your Aadhaar before uploading. Only your name, date of birth and photo are checked. Documents are stored in private encrypted storage and deleted within 30 days of verification.
            </Text>
          </View>
        </View>

        {/* Status Tracker */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Verification Status</Text>
          {statusSteps.map((s) => {
            const active =
              currentUser.verificationStatus === s.key ||
              (currentUser.verificationStatus === 'approved' && s.key !== 'rejected') ||
              (currentUser.verificationStatus === 'submitted' && s.key === 'submitted');
            return (
              <View key={s.key} style={styles.statusRow}>
                <CheckCircle2
                  size={18}
                  color={active ? Colors.success : Colors.border}
                />
                <Text style={[styles.statusText, active && styles.statusTextActive]}>
                  {s.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Upload Slots */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Masked Aadhaar (Image or PDF)</Text>
          <TouchableOpacity style={styles.uploadBox} onPress={() => pickDoc('aadhaar')}>
            <Upload size={20} color={Colors.crimsonPrimary} />
            <Text style={styles.uploadText}>
              {aadhaarName ? aadhaarName : 'Tap to select masked Aadhaar'}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.cardTitle, { marginTop: 16 }]}>2. Bio Data Document (PDF or Image)</Text>
          <TouchableOpacity style={styles.uploadBox} onPress={() => pickDoc('biodata')}>
            <FileText size={20} color={Colors.crimsonPrimary} />
            <Text style={styles.uploadText}>
              {biodataName ? biodataName : 'Tap to select Bio Data'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.consentRow}
            onPress={() => setConsent((v) => !v)}
          >
            <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
              {consent ? <Check size={13} color="#FFF" /> : null}
            </View>
            <Text style={styles.consentText}>
              I consent to manual age verification (18+) and understand my Aadhaar image is deleted after review.
            </Text>
          </TouchableOpacity>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <PrimaryButton title="Submit for Verification" onPress={handleSubmit} />

          {currentUser.verificationStatus === 'submitted' && (
            <View style={{ marginTop: 12 }}>
              <SecondaryButton
                title="Preview Approved State (Demo)"
                onPress={approveDemoVerification}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 48,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 14,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: { width: 40, height: 44, justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  content: { padding: Spacing.xl, paddingBottom: 48 },
  noticeCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Colors.crimsonSoft,
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    marginBottom: 16,
  },
  noticeTitle: { fontSize: 14, fontWeight: '700', color: Colors.maroonDeep, marginBottom: 4 },
  noticeBody: { fontSize: 12, color: Colors.textSecondary, lineHeight: 18 },
  card: {
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 10 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  statusText: { fontSize: 13, color: Colors.textMuted },
  statusTextActive: { color: Colors.textPrimary, fontWeight: '600' },
  uploadBox: {
    minHeight: 54,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.crimsonPrimary,
    backgroundColor: Colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 14,
  },
  uploadText: { fontSize: 13, fontWeight: '600', color: Colors.crimsonPrimary },
  consentRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 16 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Colors.crimsonPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxChecked: { backgroundColor: Colors.crimsonPrimary },
  consentText: { flex: 1, fontSize: 12, color: Colors.textSecondary, lineHeight: 17 },
  errorText: { color: Colors.danger, fontSize: 13, marginBottom: 10 },
});
