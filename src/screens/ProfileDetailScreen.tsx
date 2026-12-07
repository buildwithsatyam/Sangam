import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Ban, Bookmark, CheckCircle2, Flag, Lock, Maximize2, X } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { computeMatchScore } from '../services/matching';
import {
  DIET_LABELS,
  EDUCATION_LABELS,
  MARITAL_LABELS,
  OCCUPATION_LABELS,
  REPORT_REASONS,
} from '../data/constants';
import { ReportReason } from '../types/models';
import { formatHeightCmAndFeet } from '../utils/validation';
import { LabeledInput, PrimaryButton, SelectChip } from '../components/UIPrimitives';

export function ProfileDetailScreen({
  profileId,
  onBack,
}: {
  profileId: string;
  onBack: () => void;
}) {
  const {
    currentUser,
    allProfiles,
    interests,
    sendInterest,
    shortlists,
    toggleShortlist,
    blockUser,
    reportUser,
    t,
  } = useApp();

  const profile = allProfiles.find((p) => p.id === profileId);
  const [noteModal, setNoteModal] = useState(false);
  const [interestNote, setInterestNote] = useState('');
  const [reportModal, setReportModal] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('fake_profile');
  const [reportDetails, setReportDetails] = useState('');
  const [fullPhotoOpen, setFullPhotoOpen] = useState(false);

  if (!profile) return null;

  const { percentage, breakdown } = computeMatchScore(currentUser, profile);
  const existingInterest = interests.find(
    (i) =>
      (i.fromUserId === currentUser.id && i.toUserId === profile.id) ||
      (i.fromUserId === profile.id && i.toUserId === currentUser.id)
  );
  const isAccepted = existingInterest?.status === 'accepted';
  const isBlurred = profile.privacy.photoVisibility === 'blurred_until_accepted' && !isAccepted;
  const isShortlisted = shortlists.some((s) => s.profileId === profile.id);

  const handleSendInterest = () => {
    const res = sendInterest(profile.id, interestNote);
    setNoteModal(false);
    setInterestNote('');
    if (!res.ok && res.error) {
      Alert.alert('Limit Reached', res.error);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          activeOpacity={isBlurred ? 1 : 0.9}
          onPress={() => {
            if (!isBlurred) setFullPhotoOpen(true);
          }}
          style={styles.heroWrap}
        >
          <Image
            source={{ uri: profile.photos[0] }}
            style={styles.heroPhoto}
            resizeMode="cover"
            blurRadius={isBlurred ? 18 : 0}
          />
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <ArrowLeft size={22} color="#FFF" />
          </TouchableOpacity>
          {!isBlurred && (
            <View style={styles.zoomHint}>
              <Maximize2 size={14} color="#FFF" />
              <Text style={styles.zoomHintText}>{t.profileDetail.tapToZoom}</Text>
            </View>
          )}
          {isBlurred && (
            <View style={styles.blurOverlay}>
              <Lock size={18} color="#FFF" />
              <Text style={styles.blurText}>{t.profileDetail.photoBlurred}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.body}>
          {/* Connected Banner if accepted */}
          {isAccepted && (
            <View style={styles.connectedBanner}>
              <CheckCircle2 size={16} color={Colors.success} />
              <Text style={styles.connectedText}>{t.profileDetail.connected}</Text>
            </View>
          )}

          {/* Headline */}
          <View style={styles.titleRow}>
            <Text style={styles.name}>{profile.fullName}</Text>
            <View style={styles.pctBadge}>
              <Text style={styles.pctText}>{percentage}% Match</Text>
            </View>
          </View>
          <Text style={styles.headline}>
            {profile.age} yrs • {formatHeightCmAndFeet(profile.heightCm)} • {profile.currentCity},{' '}
            {profile.currentState}
          </Text>
          <View style={styles.badgeRow}>
            <View style={styles.verifiedTag}>
              <CheckCircle2 size={14} color={Colors.success} />
              <Text style={styles.verifiedTagText}>Age Verified</Text>
            </View>
            <View style={styles.commTag}>
              <Text style={styles.commTagText}>{t.communities[profile.community]}</Text>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionsRow}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title={
                  isAccepted
                    ? t.profileDetail.connected
                    : existingInterest
                    ? t.profileDetail.interestSent
                    : t.profileDetail.sendInterest
                }
                disabled={Boolean(existingInterest)}
                onPress={() => setNoteModal(true)}
              />
            </View>
            <TouchableOpacity
              style={[styles.iconBtn, isShortlisted && styles.iconBtnActive]}
              onPress={() => toggleShortlist(profile.id)}
            >
              <Bookmark
                size={20}
                color={isShortlisted ? Colors.crimsonPrimary : Colors.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => setReportModal(true)}>
              <Flag size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => {
                blockUser(profile.id);
                onBack();
              }}
            >
              <Ban size={20} color={Colors.danger} />
            </TouchableOpacity>
          </View>

          {/* About Me */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.profileDetail.aboutMe}</Text>
            <Text style={styles.sectionText}>{profile.aboutMe}</Text>
          </View>

          {/* Basic & Family */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.profileDetail.basicDetails}</Text>
            <Text style={styles.detailRow}>Marital Status: {MARITAL_LABELS[profile.maritalStatus]}</Text>
            <Text style={styles.detailRow}>Native Place: {profile.nativePlace}</Text>
            <Text style={styles.detailRow}>
              Family: {profile.familyType} • {profile.familyStatus.replace(/_/g, ' ')}
            </Text>
          </View>

          {/* Education & Career */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.profileDetail.educationCareer}</Text>
            <Text style={styles.detailRow}>
              {EDUCATION_LABELS[profile.highestEducation]} ({profile.educationDetail})
            </Text>
            <Text style={styles.detailRow}>
              {OCCUPATION_LABELS[profile.occupation]}
              {profile.employerOrBusiness ? ` • ${profile.employerOrBusiness}` : ''}
            </Text>
          </View>

          {/* Lifestyle */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.profileDetail.lifestyle}</Text>
            <Text style={styles.detailRow}>Diet: {DIET_LABELS[profile.diet]}</Text>
            <Text style={styles.detailRow}>
              Languages: {profile.languagesKnown.join(', ')}
            </Text>
          </View>

          {/* Match Breakdown */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t.profileDetail.matchBreakdown}</Text>
            {breakdown.map((b) => (
              <View key={b.label} style={styles.breakRow}>
                <Text style={styles.breakLabel}>{b.label}</Text>
                <Text style={{ color: b.matched ? Colors.success : Colors.textMuted, fontWeight: '600' }}>
                  {b.matched ? 'Matched' : 'Differs'}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Full-Screen Photo Viewer */}
      <Modal visible={fullPhotoOpen} transparent animationType="fade">
        <View style={styles.fullPhotoBackdrop}>
          <TouchableOpacity style={styles.fullPhotoClose} onPress={() => setFullPhotoOpen(false)}>
            <X size={26} color="#FFF" />
          </TouchableOpacity>
          <Image
            source={{ uri: profile.photos[0] }}
            style={styles.fullPhotoImg}
            resizeMode="contain"
          />
        </View>
      </Modal>

      {/* Send Interest Modal */}
      <Modal visible={noteModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Interest</Text>
              <TouchableOpacity onPress={() => setNoteModal(false)}>
                <X size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <LabeledInput
              label="Optional Note (max 150 chars)"
              value={interestNote}
              onChangeText={setInterestNote}
              maxLength={150}
              multiline
              placeholder="Write a polite introduction..."
            />
            <PrimaryButton title="Send Interest" onPress={handleSendInterest} />
          </View>
        </View>
      </Modal>

      {/* Report Modal */}
      <Modal visible={reportModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report Profile</Text>
              <TouchableOpacity onPress={() => setReportModal(false)}>
                <X size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={styles.chipRow}>
              {REPORT_REASONS.map((r) => (
                <SelectChip
                  key={r.value}
                  label={r.label}
                  selected={reportReason === r.value}
                  onPress={() => setReportReason(r.value)}
                />
              ))}
            </View>
            <LabeledInput
              label="Details (Optional, max 500 chars)"
              value={reportDetails}
              onChangeText={setReportDetails}
              maxLength={500}
              multiline
            />
            <PrimaryButton
              title="Submit Report"
              onPress={() => {
                reportUser(profile.id, reportReason, reportDetails);
                setReportModal(false);
                Alert.alert('Reported', 'Our moderation team will review this profile.');
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 40 },
  heroWrap: { position: 'relative' },
  heroPhoto: { width: '100%', height: 360, backgroundColor: Colors.surfaceMuted },
  backBtn: {
    position: 'absolute',
    top: 48,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomHint: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  zoomHintText: { color: '#FFF', fontSize: 11, fontWeight: '600' },
  blurOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.65)',
    padding: 10,
    borderRadius: Radii.md,
  },
  blurText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  body: { padding: Spacing.xl },
  connectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.successSoft,
    padding: 10,
    borderRadius: Radii.md,
    marginBottom: 12,
  },
  connectedText: { fontSize: 13, fontWeight: '700', color: Colors.success },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 24, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  pctBadge: {
    backgroundColor: Colors.crimsonSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  pctText: { fontSize: 12, fontWeight: '700', color: Colors.crimsonPrimary },
  headline: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10, marginBottom: 18 },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  verifiedTagText: { fontSize: 12, fontWeight: '600', color: Colors.success },
  commTag: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  commTagText: { fontSize: 12, fontWeight: '600', color: Colors.maroonDeep },
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22 },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: Radii.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnActive: { backgroundColor: Colors.crimsonSoft, borderColor: Colors.crimsonPrimary },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  sectionText: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  detailRow: { fontSize: 13, color: Colors.textSecondary, marginBottom: 5 },
  breakRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  breakLabel: { fontSize: 13, color: Colors.textSecondary },
  fullPhotoBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullPhotoClose: {
    position: 'absolute',
    top: 48,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  fullPhotoImg: { width: '100%', height: '82%' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalBox: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
});
