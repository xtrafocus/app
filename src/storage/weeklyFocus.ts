import AsyncStorage from "@react-native-async-storage/async-storage";

const WEEKLY_FOCUS_KEY = "xtra_focus_weekly_focus";

export type WeeklyFocusCheckIn = {
  id: string;
  weekId: string;
  actionType: string;
  title: string;
  completedAt: string;
};

export async function getWeeklyFocusCheckIns() {
  const json = await AsyncStorage.getItem(WEEKLY_FOCUS_KEY);

  if (!json) {
    return [];
  }

  return JSON.parse(json) as WeeklyFocusCheckIn[];
}

export async function addWeeklyFocusCheckIn(checkIn: WeeklyFocusCheckIn) {
  const current = await getWeeklyFocusCheckIns();

  const filtered = current.filter((item) => item.weekId !== checkIn.weekId);
  const updated = [checkIn, ...filtered];

  await AsyncStorage.setItem(WEEKLY_FOCUS_KEY, JSON.stringify(updated));

  return updated;
}

export async function clearWeeklyFocusCheckIns() {
  await AsyncStorage.removeItem(WEEKLY_FOCUS_KEY);
}
