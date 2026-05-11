import AsyncStorage from "@react-native-async-storage/async-storage";

const FINANCIAL_PROFILE_KEY = "xtra_focus_financial_profile";

export type SavedAnswer = {
  label: string;
  value: string;
  points: number;
};

export type FinancialProfile = {
  score: number;
  profile: string;
  priority: string;
  insight: string;
  answers: Record<string, SavedAnswer>;
  createdAt: string;
};

export async function saveFinancialProfile(profile: FinancialProfile) {
  const json = JSON.stringify(profile);
  await AsyncStorage.setItem(FINANCIAL_PROFILE_KEY, json);
}

export async function getFinancialProfile() {
  const json = await AsyncStorage.getItem(FINANCIAL_PROFILE_KEY);

  if (!json) {
    return null;
  }

  return JSON.parse(json) as FinancialProfile;
}

export async function clearFinancialProfile() {
  await AsyncStorage.removeItem(FINANCIAL_PROFILE_KEY);
}
