import { Community, DietType, EducationLevel, MaritalStatus, OccupationType, ReportReason } from '../types/models';

export const COMMUNITIES: Community[] = ['Bhumihar', 'Rajput', 'Brahmin', 'Baniya'];

export const LAUNCH_CITIES: string[] = [
  'Patna, Bihar',
  'Muzaffarpur, Bihar',
  'Gaya, Bihar',
  'Bhagalpur, Bihar',
  'Darbhanga, Bihar',
  'Ranchi, Jharkhand',
  'Jamshedpur, Jharkhand',
  'Dhanbad, Jharkhand',
  'Varanasi, Uttar Pradesh',
  'Lucknow, Uttar Pradesh',
  'Prayagraj, Uttar Pradesh',
  'Gorakhpur, Uttar Pradesh',
  'Delhi NCR',
  'Bengaluru, Karnataka',
  'Mumbai, Maharashtra',
];

export const EDUCATION_LABELS: Record<EducationLevel, string> = {
  below_graduation: 'Below Graduation',
  graduate: 'Graduate',
  postgraduate: 'Postgraduate',
  doctorate: 'Doctorate',
  professional: 'Professional Degree',
};

export const OCCUPATION_LABELS: Record<OccupationType, string> = {
  private_job: 'Private Job',
  government_job: 'Government Job',
  business: 'Business',
  self_employed: 'Self-Employed',
  doctor: 'Doctor',
  engineer: 'Engineer',
  defence: 'Defence Services',
  not_working: 'Not Working',
  student: 'Student',
};

export const MARITAL_LABELS: Record<MaritalStatus, string> = {
  never_married: 'Never Married',
  divorced: 'Divorced',
  widowed: 'Widowed',
  annulled: 'Annulled',
};

export const DIET_LABELS: Record<DietType, string> = {
  vegetarian: 'Vegetarian',
  eggetarian: 'Eggetarian',
  non_vegetarian: 'Non-Vegetarian',
  vegan: 'Vegan',
};

export const DECLINE_REASONS: string[] = [
  'Horoscope / Kundali mismatch',
  'Age or height preference mismatch',
  'Location preference',
  'Already in talks elsewhere',
  'Other',
];

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'fake_profile', label: 'Fake or misleading profile' },
  { value: 'wrong_community', label: 'Wrong declared community' },
  { value: 'harassment', label: 'Harassment or abusive behaviour' },
  { value: 'money_request', label: 'Asking for money / fraud' },
  { value: 'inappropriate_photo', label: 'Inappropriate photo' },
  { value: 'other', label: 'Other' },
];
