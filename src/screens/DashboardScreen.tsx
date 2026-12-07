import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AlertCircle, CheckCircle2, Heart, MessageCircle, ShieldAlert, Sparkles } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { queryEligibleMatches } from '../services/matching';
import { EDUCATION_LABELS, OCCUPATION_LABELS } from '../data/constants';
import { LanguageSwitchPill } from '../components/SangamLogo';

export function DashboardScreen({
  onOpenProfile,
  onOpenVerification,
  onOpenProfileBuilder,
  onOpenSearch,
  onOpenInterests,
  onOpenMessages,
}: {
  onOpenProfile: (profileId: string) => void;
  onOpenVerification: () => void;
  onOpenProfileBuilder: () => void;
  onOpenSearch: () => void;
  onOpenInterests: () => void;
  onOpenMessages: () => void;
}) {
  const { currentUser, allProfiles, blockedIds, interests, chats, t } = useApp();

  const matches = queryEligibleMatches({
    viewer: currentUser,
    allProfiles,
    blockedIds,
    interests,
  }).slice(0, 12);

  const acceptedPartnerIds = new Set(
    interests
      .filter((i) => i.status === 'accepted')
      .map((i) => (i.fromUserId === currentUser.id ? i.toUserId : i.fromUserId))
  );

  const receivedCount = interests.filter(
    (i) => i.toUserId === currentUser.id && i.status === 'pending'
  ).length;
  const unreadCount = chats.reduce((acc, c) => acc + c.unreadCount, 0);

  const hasPendingBasicDetails =
    !currentUser.educationDetail.trim() ||
    !currentUser.nativePlace.trim() ||
    currentUser.aboutMe.trim().length < 50 ||
    currentUser.photos.length === 0;

  const completionFields = [
    Boolean(currentUser.fullName),
    Boolean(currentUser.educationDetail),
    Boolean(currentUser.nativePlace),
    Boolean(currentUser.aboutMe.length >= 50),
    currentUser.photos.length > 0,
    currentUser.ageVerified,
  ];
  const completionPct = Math.round(
    (completionFields.filter(Boolean).length / completionFields.length) * 100
  );

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Top Maroon Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>
            {t.home.greeting}, {currentUser.fullName || 'Member'}
          </Text>
          <Text style={styles.subText}>
            {t.communities[currentUser.community]} • {currentUser.currentCity}, {currentUser.currentState}
          </Text>
        </View>
        <LanguageSwitchPill light />
      </View>

      <View style={styles.body}>
        {/* Pending Basic Profile Details Reminder */}
        {hasPendingBasicDetails && (
          <TouchableOpacity
            style={styles.pendingBanner}
            onPress={onOpenProfileBuilder}
            activeOpacity={0.85}
          >
            <AlertCircle size={22} color={Colors.crimsonPrimary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.pendingTitle}>{t.home.pendingDetailsTitle}</Text>
              <Text style={styles.verifyDesc}>{t.home.pendingDetailsDesc}</Text>
            </View>
            <Text style={styles.verifyCta}>{t.home.completeNow}</Text>
          </TouchableOpacity>
        )}

        {/* Verification Banner */}
        {!currentUser.ageVerified ? (
          <TouchableOpacity style={styles.verifyBanner} onPress={onOpenVerification} activeOpacity={0.85}>
            <ShieldAlert size={22} color={Colors.warning} />
            <View style={{ flex: 1 }}>
              <Text style={styles.verifyTitle}>{t.home.verificationPending}</Text>
              <Text style={styles.verifyDesc}>{t.home.verificationPendingDesc}</Text>
            </View>
            <Text style={styles.verifyCta}>{t.home.completeVerification}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.verifiedPill}>
            <CheckCircle2 size={16} color={Colors.success} />
            <Text style={styles.verifiedPillText}>{t.home.verificationApproved}</Text>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.statCard} onPress={onOpenInterests}>
            <Heart size={20} color={Colors.crimsonPrimary} />
            <Text style={styles.statNum}>{receivedCount}</Text>
            <Text style={styles.statLabel}>{t.home.interestsReceived}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.statCard} onPress={onOpenMessages}>
            <MessageCircle size={20} color={Colors.crimsonPrimary} />
            <Text style={styles.statNum}>{unreadCount}</Text>
            <Text style={styles.statLabel}>{t.home.unreadMessages}</Text>
          </TouchableOpacity>

          <View style={styles.statCard}>
            <Sparkles size={20} color={Colors.crimsonPrimary} />
            <Text style={styles.statNum}>{completionPct}%</Text>
            <Text style={styles.statLabel}>{t.home.profileCompletion}</Text>
          </View>
        </View>

        {/* Daily Recommended Matches (10+ profiles) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t.home.dailyMatches} ({matches.length})
          </Text>
          <TouchableOpacity onPress={onOpenSearch}>
            <Text style={styles.viewAll}>{t.home.viewAll}</Text>
          </TouchableOpacity>
        </View>

        {matches.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t.home.noMatches}</Text>
          </View>
        ) : (
          matches.map(({ profile, matchPercentage }) => {
            const shouldBlur =
              profile.privacy.photoVisibility === 'blurred_until_accepted' &&
              !acceptedPartnerIds.has(profile.id);
            return (
              <TouchableOpacity
                key={profile.id}
                style={styles.matchCard}
                onPress={() => onOpenProfile(profile.id)}
                activeOpacity={0.85}
              >
                <Image
                  source={{ uri: profile.photos[0] }}
                  style={styles.avatar}
                  blurRadius={shouldBlur ? 14 : 0}
                />
                <View style={styles.matchInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.matchName}>{profile.fullName}</Text>
                    <View style={styles.pctBadge}>
                      <Text style={styles.pctText}>{matchPercentage}%</Text>
                    </View>
                  </View>
                  <Text style={styles.matchMeta}>
                    {profile.age} yrs • {profile.currentCity}, {profile.currentState}
                  </Text>
                  <Text style={styles.matchMeta}>
                    {EDUCATION_LABELS[profile.highestEducation]} • {OCCUPATION_LABELS[profile.occupation]}
                  </Text>
                  <View style={styles.verifiedTag}>
                    <CheckCircle2 size={12} color={Colors.success} />
                    <Text style={styles.verifiedTagText}>{t.search.ageVerified}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 28 },
  header: {
    backgroundColor: Colors.maroonHero,
    paddingTop: 52,
    paddingHorizontal: Spacing.xl,
    paddingBottom: 22,
    flexDirection: 'row',
    alignItems: 'center',
  },
  greeting: { fontSize: 22, fontWeight: '700', color: Colors.textOnDark },
  subText: { fontSize: 13, color: Colors.creamGold, marginTop: 3 },
  body: { padding: Spacing.lg },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.crimsonSoft,
    borderWidth: 1,
    borderColor: Colors.crimsonPrimary,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginBottom: 12,
  },
  pendingTitle: { fontSize: 13, fontWeight: '700', color: Colors.maroonDeep },
  verifyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.warningSoft,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginBottom: 16,
  },
  verifyTitle: { fontSize: 13, fontWeight: '700', color: Colors.warning },
  verifyDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  verifyCta: { fontSize: 12, fontWeight: '700', color: Colors.crimsonPrimary },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.successSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    marginBottom: 16,
  },
  verifiedPillText: { fontSize: 12, fontWeight: '700', color: Colors.success },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statNum: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginTop: 6 },
  statLabel: { fontSize: 11, color: Colors.textSecondary, textAlign: 'center', marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  viewAll: { fontSize: 13, fontWeight: '600', color: Colors.crimsonPrimary },
  emptyCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.xl,
    borderRadius: Radii.md,
    alignItems: 'center',
  },
  emptyText: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
  matchCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatar: { width: 84, height: 104, borderRadius: Radii.md, backgroundColor: Colors.surfaceMuted },
  matchInfo: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  matchName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  pctBadge: {
    backgroundColor: Colors.crimsonSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  pctText: { fontSize: 11, fontWeight: '700', color: Colors.crimsonPrimary },
  matchMeta: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  verifiedTag: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  verifiedTagText: { fontSize: 11, fontWeight: '600', color: Colors.success },
});
