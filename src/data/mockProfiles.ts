import { Community, DietType, EducationLevel, IncomeRange, OccupationType, UserProfile } from '../types/models';

const defaultPrefs = {
  ageMin: 21,
  ageMax: 30,
  ageMustHave: false,
  heightMinCm: 152,
  heightMaxCm: 185,
  heightMustHave: false,
  maritalStatuses: ['never_married'] as UserProfile['preferences']['maritalStatuses'],
  maritalMustHave: false,
  educations: ['graduate', 'postgraduate', 'professional'] as UserProfile['preferences']['educations'],
  educationMustHave: false,
  occupations: ['private_job', 'government_job', 'doctor', 'engineer'] as UserProfile['preferences']['occupations'],
  occupationMustHave: false,
  locations: ['Bihar', 'Jharkhand', 'Uttar Pradesh'],
  locationMustHave: false,
  diets: ['vegetarian'] as UserProfile['preferences']['diets'],
  dietMustHave: false,
  expectationsNote: 'Looking for an educated, family-oriented partner with traditional values.',
};

const FEMALE_PHOTOS = [
  'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=600&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&q=80',
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600&q=80',
  'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=600&q=80',
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&q=80',
];

const MALE_PHOTOS = [
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=600&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=600&q=80',
  'https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?w=600&q=80',
  'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=600&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&q=80',
];

const FEMALE_NAMES: Record<Community, string[]> = {
  Bhumihar: [
    'Ananya Sharma', 'Priya Singh', 'Nandini Rai', 'Shreya Thakur', 'Kavya Sinha',
    'Ishita Pandey', 'Roshni Verma', 'Sakshi Sharma', 'Tanvi Rai', 'Megha Singh',
  ],
  Rajput: [
    'Meera Rathore', 'Divya Chauhan', 'Aishwarya Singh', 'Riya Sisodia', 'Kirti Tomar',
    'Niharika Jadeja', 'Pooja Solanki', 'Aditi Parihar', 'Swati Bundela', 'Vaishali Singh',
  ],
  Brahmin: [
    'Aditi Mishra', 'Srishti Tiwari', 'Anjali Jha', 'Pallavi Dubey', 'Neha Shukla',
    'Komal Tripathi', 'Ritu Pandey', 'garima Chaturvedi', 'Shubhi Pathak', 'kritika Dixit',
  ],
  Baniya: [
    'Sneha Gupta', 'Rashi Agrawal', 'Nidhi Garg', 'Muskan Bansal', 'Tanya Mittal',
    'Kajal Goyal', 'Simran Jain', 'Khushi Singhal', 'Ruchika Gupta', 'Payal Maheshwari',
  ],
};

const MALE_NAMES: Record<Community, string[]> = {
  Bhumihar: [
    'Aarav Sinha', 'Vikram Rai', 'Rohit Sharma', 'Aditya Thakur', 'Pranav Singh',
    'Kunal Pandey', 'Harshvardhan Rai', 'Siddharth Sharma', 'Nikhil Singh', 'Abhinav Sinha',
  ],
  Rajput: [
    'Raghavendra Singh', 'Devansh Rathore', 'Arjun Chauhan', 'Yuvraj Sisodia', 'Karanveer Tomar',
    'Suryansh Solanki', 'Prithvi Jadeja', 'Harsh Parihar', 'Veerendra Singh', 'Ranveer Bundela',
  ],
  Brahmin: [
    'Siddharth Tiwari', 'Ankit Mishra', 'Prashant Jha', 'Gaurav Dubey', 'Vivek Shukla',
    'Mayank Tripathi', 'Saurabh Pandey', 'Utkarsh Pathak', 'Rishabh Dixit', 'Shubham Chaturvedi',
  ],
  Baniya: [
    'Rohan Gupta', 'Akash Agrawal', 'Nitin Garg', 'Varun Bansal', 'Keshav Mittal',
    'Sahil Goyal', 'Aman Singhal', 'Piyush Jain', 'Tushar Gupta', 'Deepak Maheshwari',
  ],
};

// Varied profiles so match % spans 100%, 85%, 75%, 70%, 60%, etc.
const VARIATION_PRESETS: {
  ageOffset: number;
  heightF: number;
  heightM: number;
  edu: EducationLevel;
  eduDetail: string;
  occ: OccupationType;
  city: string;
  state: string;
  diet: DietType;
  income: IncomeRange;
  blurred: boolean;
}[] = [
  { ageOffset: 0, heightF: 162, heightM: 176, edu: 'postgraduate', eduDetail: 'MBA Finance', occ: 'private_job', city: 'Patna', state: 'Bihar', diet: 'vegetarian', income: '10_to_20_lakh', blurred: false },
  { ageOffset: 1, heightF: 160, heightM: 178, edu: 'professional', eduDetail: 'MBBS', occ: 'doctor', city: 'Varanasi', state: 'Uttar Pradesh', diet: 'vegetarian', income: '20_to_50_lakh', blurred: true },
  { ageOffset: 2, heightF: 165, heightM: 175, edu: 'graduate', eduDetail: 'B.Tech CSE', occ: 'engineer', city: 'Ranchi', state: 'Jharkhand', diet: 'vegetarian', income: '10_to_20_lakh', blurred: false },
  { ageOffset: 3, heightF: 158, heightM: 180, edu: 'postgraduate', eduDetail: 'M.A. Economics', occ: 'government_job', city: 'Lucknow', state: 'Uttar Pradesh', diet: 'vegetarian', income: '5_to_10_lakh', blurred: false },
  { ageOffset: 4, heightF: 163, heightM: 174, edu: 'graduate', eduDetail: 'B.Com Honours', occ: 'business', city: 'Delhi NCR', state: 'Delhi', diet: 'vegetarian', income: '20_to_50_lakh', blurred: false },
  { ageOffset: 5, heightF: 156, heightM: 172, edu: 'doctorate', eduDetail: 'Ph.D. Literature', occ: 'private_job', city: 'Bengaluru', state: 'Karnataka', diet: 'eggetarian', income: '10_to_20_lakh', blurred: true },
  { ageOffset: 6, heightF: 166, heightM: 181, edu: 'graduate', eduDetail: 'B.Sc. IT', occ: 'self_employed', city: 'Mumbai', state: 'Maharashtra', diet: 'eggetarian', income: '5_to_10_lakh', blurred: false },
  { ageOffset: -1, heightF: 159, heightM: 173, edu: 'below_graduation', eduDetail: 'Diploma in Design', occ: 'student', city: 'Muzaffarpur', state: 'Bihar', diet: 'non_vegetarian', income: 'below_3_lakh', blurred: false },
  { ageOffset: 7, heightF: 150, heightM: 177, edu: 'professional', eduDetail: 'Chartered Accountant', occ: 'self_employed', city: 'Pune', state: 'Maharashtra', diet: 'non_vegetarian', income: '5_to_10_lakh', blurred: false },
  { ageOffset: 8, heightF: 164, heightM: 179, edu: 'postgraduate', eduDetail: 'M.Sc. Physics', occ: 'government_job', city: 'Prayagraj', state: 'Uttar Pradesh', diet: 'vegetarian', income: '10_to_20_lakh', blurred: false },
];

function buildProfiles(): UserProfile[] {
  const list: UserProfile[] = [];
  const communities: Community[] = ['Bhumihar', 'Rajput', 'Brahmin', 'Baniya'];

  for (const community of communities) {
    for (let i = 0; i < 10; i++) {
      const p = VARIATION_PRESETS[i];
      const fAge = 24 + p.ageOffset;
      const mAge = 26 + p.ageOffset;

      list.push({
        id: `f_${community.toLowerCase()}_${i + 1}`,
        accountStatus: 'active',
        profileState: 'live',
        verificationStatus: 'approved',
        ageVerified: true,
        fullName: FEMALE_NAMES[community][i],
        dob: `${2026 - fAge}-05-14`,
        age: fAge,
        gender: 'female',
        lookingFor: 'groom',
        community,
        maritalStatus: 'never_married',
        heightCm: p.heightF,
        birthTime: '08:30',
        birthTimeAccuracy: 'exact',
        birthPlace: `${p.city}, ${p.state}`,
        manglik: 'no',
        highestEducation: p.edu,
        educationDetail: p.eduDetail,
        occupation: p.occ,
        annualIncome: p.income,
        brothersCount: 1,
        brothersMarried: 0,
        sistersCount: 1,
        sistersMarried: 1,
        familyType: i % 2 === 0 ? 'nuclear' : 'joint',
        familyStatus: 'upper_middle_class',
        nativePlace: `${p.city}, ${p.state}`,
        currentCity: p.city,
        currentState: p.state,
        diet: p.diet,
        smoking: 'never',
        drinking: 'never',
        languagesKnown: ['Hindi', 'English'],
        aboutMe:
          'Warm-hearted, family-oriented person who values honesty, mutual respect, and cultural traditions alongside modern education.',
        photos: [FEMALE_PHOTOS[i % FEMALE_PHOTOS.length]],
        preferences: defaultPrefs,
        privacy: {
          whoCanSeeProfile: 'all_verified',
          photoVisibility: p.blurred ? 'blurred_until_accepted' : 'all_verified',
          incomeVisibility: 'shown',
          hideProfile: false,
        },
        lastActiveMinutesAgo: (i + 1) * 7,
        createdAt: `2026-12-0${(i % 6) + 1}T10:00:00Z`,
      });

      list.push({
        id: `m_${community.toLowerCase()}_${i + 1}`,
        accountStatus: 'active',
        profileState: 'live',
        verificationStatus: 'approved',
        ageVerified: true,
        fullName: MALE_NAMES[community][i],
        dob: `${2026 - mAge}-08-19`,
        age: mAge,
        gender: 'male',
        lookingFor: 'bride',
        community,
        maritalStatus: 'never_married',
        heightCm: p.heightM,
        birthTime: '11:00',
        birthTimeAccuracy: 'exact',
        birthPlace: `${p.city}, ${p.state}`,
        manglik: 'no',
        highestEducation: p.edu,
        educationDetail: p.eduDetail,
        occupation: p.occ,
        annualIncome: p.income,
        brothersCount: 1,
        brothersMarried: 0,
        sistersCount: 1,
        sistersMarried: 1,
        familyType: i % 2 === 0 ? 'joint' : 'nuclear',
        familyStatus: 'upper_middle_class',
        nativePlace: `${p.city}, ${p.state}`,
        currentCity: p.city,
        currentState: p.state,
        diet: p.diet,
        smoking: 'never',
        drinking: 'never',
        languagesKnown: ['Hindi', 'English'],
        aboutMe:
          'Simple, career-focused and family-oriented person looking for a supportive, well-educated life partner.',
        photos: [MALE_PHOTOS[i % MALE_PHOTOS.length]],
        preferences: defaultPrefs,
        privacy: {
          whoCanSeeProfile: 'all_verified',
          photoVisibility: p.blurred ? 'blurred_until_accepted' : 'all_verified',
          incomeVisibility: 'shown',
          hideProfile: false,
        },
        lastActiveMinutesAgo: (i + 1) * 9,
        createdAt: `2026-12-0${(i % 6) + 1}T11:00:00Z`,
      });
    }
  }

  return list;
}

export const MOCK_PROFILES: UserProfile[] = buildProfiles();
