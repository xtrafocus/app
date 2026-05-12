import AsyncStorage from "@react-native-async-storage/async-storage";

const FINANCIAL_PROFILE_KEY = "xtra_focus_financial_profile";

export type SavedAnswer = {
  label: string;
  value: string;
  points: number;
};

export type FinancialProfile = {
  baseScore: number;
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

import { FinancialDecision } from "./financialDecisions";
import { FinancialGoal } from "./financialGoals";

export function calculateDynamicScore(params: {
  baseScore: number;
  goals: FinancialGoal[];
  decisions: FinancialDecision[];
}) {
  const { baseScore, goals, decisions } = params;

  let score = baseScore;

  // OBJETIVOS
  const completedGoals = goals.filter(
    (goal) => goal.currentAmount >= goal.targetAmount,
  ).length;

  score += completedGoals * 6;

  // PROGRESO TOTAL
  const totalProgress = goals.reduce((sum, goal) => {
    if (goal.targetAmount <= 0) return sum;

    return sum + goal.currentAmount / goal.targetAmount;
  }, 0);

  score += Math.min(totalProgress * 12, 18);

  // DECISIONES
  const good = decisions.filter((d) => d.tone === "good").length;
  const medium = decisions.filter((d) => d.tone === "medium").length;
  const bad = decisions.filter((d) => d.tone === "bad").length;

  score += good * 2;
  score += medium * 0.5;
  score -= bad * 2;

  return Math.max(0, Math.min(Math.round(score), 100));
}

export async function updateFinancialScore(newScore: number) {
  const current = await getFinancialProfile();

  if (!current) {
    return null;
  }

  const updated: FinancialProfile = {
    ...current,
    score: Math.max(0, Math.min(100, Math.round(newScore))),
  };

  await saveFinancialProfile(updated);

  return updated;
}

export async function increaseFinancialScore(amount: number) {
  const current = await getFinancialProfile();

  if (!current) {
    return null;
  }

  const nextScore = current.score + amount;

  return updateFinancialScore(nextScore);
}
