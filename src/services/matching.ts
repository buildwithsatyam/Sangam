import {
  InterestItem,
  SearchFilters,
  SortOption,
  UserProfile,
} from '../types/models';

export interface MatchBreakdownItem {
  label: string;
  matched: boolean;
  weight: number;
}

export interface ScoredProfile {
  profile: UserProfile;
  matchPercentage: number;
  twoWayMatch: boolean;
  breakdown: MatchBreakdownItem[];
}

/**
 * Compute Match Percentage using weighted preference factors:
 * Age (15), Height (10), Education (15), Occupation (15), Location (15),
 * Marital status (10), Diet/smoking/drinking (15), Income (5) = 100 total.
 */
export function computeMatchScore(
  viewer: UserProfile,
  candidate: UserProfile
): { percentage: number; mustHaveFailed: boolean; breakdown: MatchBreakdownItem[] } {
  const prefs = viewer.preferences;
  let earned = 0;
  let available = 0;
  let mustHaveFailed = false;
  const breakdown: MatchBreakdownItem[] = [];

  // 1. Age (15)
  available += 15;
  const ageOk = candidate.age >= prefs.ageMin && candidate.age <= prefs.ageMax;
  const ageClose = !ageOk && candidate.age >= prefs.ageMin - 2 && candidate.age <= prefs.ageMax + 2;
  if (ageOk) earned += 15;
  else if (ageClose) earned += 7.5;
  if (!ageOk && prefs.ageMustHave) mustHaveFailed = true;
  breakdown.push({ label: 'Age', matched: ageOk, weight: 15 });

  // 2. Height (10)
  available += 10;
  const heightOk = candidate.heightCm >= prefs.heightMinCm && candidate.heightCm <= prefs.heightMaxCm;
  if (heightOk) earned += 10;
  if (!heightOk && prefs.heightMustHave) mustHaveFailed = true;
  breakdown.push({ label: 'Height', matched: heightOk, weight: 10 });

  // 3. Education (15)
  if (prefs.educations.length > 0) {
    available += 15;
    const eduOk = prefs.educations.includes(candidate.highestEducation);
    if (eduOk) earned += 15;
    if (!eduOk && prefs.educationMustHave) mustHaveFailed = true;
    breakdown.push({ label: 'Education', matched: eduOk, weight: 15 });
  }

  // 4. Occupation (15)
  if (prefs.occupations.length > 0) {
    available += 15;
    const occOk = prefs.occupations.includes(candidate.occupation);
    if (occOk) earned += 15;
    if (!occOk && prefs.occupationMustHave) mustHaveFailed = true;
    breakdown.push({ label: 'Occupation', matched: occOk, weight: 15 });
  }

  // 5. Location (15)
  if (prefs.locations.length > 0) {
    available += 15;
    const locOk = prefs.locations.some(
      (loc) =>
        candidate.currentCity.toLowerCase().includes(loc.toLowerCase()) ||
        candidate.currentState.toLowerCase().includes(loc.toLowerCase())
    );
    if (locOk) earned += 15;
    if (!locOk && prefs.locationMustHave) mustHaveFailed = true;
    breakdown.push({ label: 'Location', matched: locOk, weight: 15 });
  }

  // 6. Marital status (10)
  if (prefs.maritalStatuses.length > 0) {
    available += 10;
    const maritalOk = prefs.maritalStatuses.includes(candidate.maritalStatus);
    if (maritalOk) earned += 10;
    if (!maritalOk && prefs.maritalMustHave) mustHaveFailed = true;
    breakdown.push({ label: 'Marital status', matched: maritalOk, weight: 10 });
  }

  // 7. Diet/smoking/drinking (15)
  if (prefs.diets.length > 0) {
    available += 15;
    const dietOk = prefs.diets.includes(candidate.diet);
    if (dietOk) earned += 15;
    if (!dietOk && prefs.dietMustHave) mustHaveFailed = true;
    breakdown.push({ label: 'Diet & lifestyle', matched: dietOk, weight: 15 });
  }

  // 8. Income (5)
  available += 5;
  const incomeOk =
    candidate.annualIncome === '10_to_20_lakh' ||
    candidate.annualIncome === '20_to_50_lakh' ||
    candidate.annualIncome === '50_plus_lakh';
  if (incomeOk) earned += 5;
  breakdown.push({ label: 'Income', matched: incomeOk, weight: 5 });

  const percentage = available > 0 ? Math.round((earned / available) * 100) : 85;
  return { percentage, mustHaveFailed, breakdown };
}

/**
 * Shared query helper enforcing:
 * 1. Same community as the viewer
 * 2. Gender matches the viewer's "looking for"
 * 3. Profile is Live and age verified
 * 4. Not blocked in either direction, and not declined
 * 5. Within profile's own visibility setting
 */
export function queryEligibleMatches(params: {
  viewer: UserProfile;
  allProfiles: UserProfile[];
  blockedIds: string[];
  interests: InterestItem[];
  filters?: SearchFilters;
  sort?: SortOption;
}): ScoredProfile[] {
  const { viewer, allProfiles, blockedIds, interests, filters, sort = 'best_match' } = params;
  const expectedGender = viewer.lookingFor === 'bride' ? 'female' : 'male';

  const declinedIds = new Set(
    interests
      .filter((i) => i.status === 'declined' && (i.fromUserId === viewer.id || i.toUserId === viewer.id))
      .map((i) => (i.fromUserId === viewer.id ? i.toUserId : i.fromUserId))
  );

  const sentToIds = new Set(
    interests.filter((i) => i.fromUserId === viewer.id).map((i) => i.toUserId)
  );

  const results: ScoredProfile[] = [];

  for (const candidate of allProfiles) {
    if (candidate.id === viewer.id) continue;
    if (candidate.community !== viewer.community) continue;
    if (candidate.gender !== expectedGender) continue;
    if (candidate.profileState !== 'live' || !candidate.ageVerified) continue;
    if (blockedIds.includes(candidate.id) || declinedIds.has(candidate.id)) continue;
    if (
      candidate.privacy.hideProfile ||
      (candidate.privacy.whoCanSeeProfile === 'sent_interest_only' && !sentToIds.has(candidate.id))
    ) {
      continue;
    }

    if (filters) {
      if (candidate.age < filters.ageMin || candidate.age > filters.ageMax) continue;
      if (candidate.heightCm < filters.heightMinCm || candidate.heightCm > filters.heightMaxCm) continue;
      if (filters.maritalStatus && candidate.maritalStatus !== filters.maritalStatus) continue;
      if (filters.education && candidate.highestEducation !== filters.education) continue;
      if (filters.occupation && candidate.occupation !== filters.occupation) continue;
      if (filters.diet && candidate.diet !== filters.diet) continue;
      if (filters.withPhotoOnly && candidate.photos.length === 0) continue;
      if (
        filters.cityOrState &&
        !`${candidate.currentCity} ${candidate.currentState}`
          .toLowerCase()
          .includes(filters.cityOrState.toLowerCase())
      ) {
        continue;
      }
    }

    const viewerToCand = computeMatchScore(viewer, candidate);
    if (viewerToCand.mustHaveFailed && filters) continue;

    const candToViewer = computeMatchScore(candidate, viewer);
    results.push({
      profile: candidate,
      matchPercentage: viewerToCand.percentage,
      twoWayMatch: !candToViewer.mustHaveFailed && candToViewer.percentage >= 70,
      breakdown: viewerToCand.breakdown,
    });
  }

  results.sort((a, b) => {
    if (sort === 'newest') {
      return b.profile.createdAt.localeCompare(a.profile.createdAt);
    }
    if (sort === 'recently_active') {
      return (a.profile.lastActiveMinutesAgo ?? 999) - (b.profile.lastActiveMinutesAgo ?? 999);
    }
    if (sort === 'nearest') {
      const aSameState = a.profile.currentState === viewer.currentState ? 0 : 1;
      const bSameState = b.profile.currentState === viewer.currentState ? 0 : 1;
      if (aSameState !== bSameState) return aSameState - bSameState;
    }
    return b.matchPercentage - a.matchPercentage;
  });

  return results;
}
