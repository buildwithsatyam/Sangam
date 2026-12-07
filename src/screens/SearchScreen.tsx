import React, { useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CheckCircle2, SlidersHorizontal, X } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { queryEligibleMatches } from '../services/matching';
import { DIET_LABELS, EDUCATION_LABELS, OCCUPATION_LABELS } from '../data/constants';
import { DietType, EducationLevel, SearchFilters, SortOption } from '../types/models';
import { formatHeightCmAndFeet } from '../utils/validation';
import { LabeledInput, PrimaryButton, SecondaryButton, SelectChip } from '../components/UIPrimitives';

const DEFAULT_FILTERS: SearchFilters = {
  ageMin: 18,
  ageMax: 45,
  heightMinCm: 130,
  heightMaxCm: 210,
  withPhotoOnly: false,
};

export function SearchScreen({
  onOpenProfile,
}: {
  onOpenProfile: (profileId: string) => void;
}) {
  const { currentUser, allProfiles, blockedIds, interests, t } = useApp();
  const [sort, setSort] = useState<SortOption>('best_match');
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const results = queryEligibleMatches({
    viewer: currentUser,
    allProfiles,
    blockedIds,
    interests,
    filters,
    sort,
  });

  const acceptedPartnerIds = new Set(
    interests
      .filter((i) => i.status === 'accepted')
      .map((i) => (i.fromUserId === currentUser.id ? i.toUserId : i.fromUserId))
  );

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t.search.title}</Text>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterModalOpen(true)}>
          <SlidersHorizontal size={18} color={Colors.crimsonPrimary} />
          <Text style={styles.filterBtnText}>{t.search.filters}</Text>
        </TouchableOpacity>
      </View>

      {/* Community Lock Banner */}
      <View style={styles.lockBar}>
        <Text style={styles.lockBarText}>
          {t.search.communityLockNote} {t.communities[currentUser.community]}
        </Text>
      </View>

      {/* Sort Row — separated cleanly from profile cards */}
      <View style={styles.sortWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortContent}
        >
          {(
            [
              { key: 'best_match', label: t.search.sortBest },
              { key: 'newest', label: t.search.sortNewest },
              { key: 'recently_active', label: t.search.sortActive },
              { key: 'nearest', label: t.search.sortNearest },
            ] as { key: SortOption; label: string }[]
          ).map((s) => (
            <SelectChip
              key={s.key}
              label={s.label}
              selected={sort === s.key}
              onPress={() => setSort(s.key)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Results */}
      <ScrollView contentContainerStyle={styles.listContent}>
        {results.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t.search.noResults}</Text>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton
                title={t.search.resetFilters}
                onPress={() => setFilters(DEFAULT_FILTERS)}
              />
            </View>
          </View>
        ) : (
          results.map(({ profile, matchPercentage, twoWayMatch }) => {
            const shouldBlur =
              profile.privacy.photoVisibility === 'blurred_until_accepted' &&
              !acceptedPartnerIds.has(profile.id);
            return (
              <TouchableOpacity
                key={profile.id}
                style={styles.card}
                onPress={() => onOpenProfile(profile.id)}
                activeOpacity={0.85}
              >
                <View style={styles.photoWrap}>
                  <Image
                    source={{ uri: profile.photos[0] }}
                    style={styles.photoBg}
                    resizeMode="cover"
                    blurRadius={20}
                  />
                  <Image
                    source={{ uri: profile.photos[0] }}
                    style={styles.photo}
                    resizeMode="contain"
                    blurRadius={shouldBlur ? 14 : 0}
                  />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text style={styles.name}>{profile.fullName}</Text>
                    <View style={styles.matchBadge}>
                      <Text style={styles.matchBadgeText}>
                        {matchPercentage}
                        {t.search.matchPct}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.meta}>
                    {profile.age} yrs • {formatHeightCmAndFeet(profile.heightCm)}
                  </Text>
                  <Text style={styles.meta}>
                    {profile.currentCity}, {profile.currentState}
                  </Text>
                  <Text style={styles.meta}>
                    {EDUCATION_LABELS[profile.highestEducation]} • {OCCUPATION_LABELS[profile.occupation]}
                  </Text>

                  <View style={styles.tagsRow}>
                    <View style={styles.verifiedTag}>
                      <CheckCircle2 size={12} color={Colors.success} />
                      <Text style={styles.verifiedTagText}>{t.search.ageVerified}</Text>
                    </View>
                    {twoWayMatch && (
                      <View style={styles.twoWayTag}>
                        <Text style={styles.twoWayText}>{t.search.twoWayMatch}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Filter Drawer Modal */}
      <Modal visible={filterModalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.search.filters}</Text>
              <TouchableOpacity onPress={() => setFilterModalOpen(false)}>
                <X size={22} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <LabeledInput
                label="City or State"
                value={filters.cityOrState ?? ''}
                onChangeText={(v) => setFilters((f) => ({ ...f, cityOrState: v }))}
                placeholder="e.g. Patna, Bihar, Lucknow"
              />

              <Text style={styles.filterLabel}>Education</Text>
              <View style={styles.chipRow}>
                {(Object.keys(EDUCATION_LABELS) as EducationLevel[]).map((ed) => (
                  <SelectChip
                    key={ed}
                    label={EDUCATION_LABELS[ed]}
                    selected={filters.education === ed}
                    onPress={() =>
                      setFilters((f) => ({ ...f, education: f.education === ed ? undefined : ed }))
                    }
                  />
                ))}
              </View>

              <Text style={styles.filterLabel}>Diet</Text>
              <View style={styles.chipRow}>
                {(Object.keys(DIET_LABELS) as DietType[]).map((d) => (
                  <SelectChip
                    key={d}
                    label={DIET_LABELS[d]}
                    selected={filters.diet === d}
                    onPress={() => setFilters((f) => ({ ...f, diet: f.diet === d ? undefined : d }))}
                  />
                ))}
              </View>

              <View style={{ marginTop: 16 }}>
                <PrimaryButton title={t.common.done} onPress={() => setFilterModalOpen(false)} />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 50,
    paddingHorizontal: Spacing.xl,
    paddingBottom: 14,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.crimsonSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.pill,
  },
  filterBtnText: { fontSize: 13, fontWeight: '600', color: Colors.crimsonPrimary },
  lockBar: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: Spacing.xl,
    paddingVertical: 8,
  },
  lockBarText: { fontSize: 12, color: Colors.maroonDeep, fontWeight: '600' },
  sortWrap: {
    flexShrink: 0,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingTop: 10,
    paddingBottom: 6,
    marginBottom: 8,
  },
  sortContent: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  listContent: { padding: Spacing.lg, paddingTop: Spacing.md, paddingBottom: 32 },
  emptyCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.xl,
    borderRadius: Radii.lg,
    alignItems: 'center',
  },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  photoWrap: {
    width: '100%',
    height: 260,
    backgroundColor: Colors.surfaceMuted,
    overflow: 'hidden',
    position: 'relative',
  },
  photoBg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.35,
  },
  photo: { width: '100%', height: '100%' },
  cardBody: { padding: Spacing.lg },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  matchBadge: {
    backgroundColor: Colors.crimsonSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  matchBadgeText: { fontSize: 12, fontWeight: '700', color: Colors.crimsonPrimary },
  meta: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  tagsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  verifiedTagText: { fontSize: 11, fontWeight: '600', color: Colors.success },
  twoWayTag: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  twoWayText: { fontSize: 11, fontWeight: '600', color: Colors.maroonDeep },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    padding: Spacing.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  filterLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
});
