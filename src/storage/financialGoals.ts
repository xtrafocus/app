import AsyncStorage from "@react-native-async-storage/async-storage";

const FINANCIAL_GOALS_KEY = "xtra_focus_financial_goals";

export type GoalContribution = {
  id: string;
  amount: number;
  type: "planned" | "custom" | "skipped";
  date: string;
};

export type FinancialGoal = {
  id: string;
  type: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  monthlyContribution: number;
  createdAt: string;
  contributions?: GoalContribution[];
  isPrimary?: boolean;
};

export async function saveFinancialGoals(goals: FinancialGoal[]) {
  await AsyncStorage.setItem(FINANCIAL_GOALS_KEY, JSON.stringify(goals));
}

export async function getFinancialGoals() {
  const json = await AsyncStorage.getItem(FINANCIAL_GOALS_KEY);

  if (!json) {
    return [];
  }

  return JSON.parse(json) as FinancialGoal[];
}

export async function addFinancialGoal(goal: FinancialGoal) {
  const currentGoals = await getFinancialGoals();
  const updatedGoals = [goal, ...currentGoals];

  await saveFinancialGoals(updatedGoals);

  return updatedGoals;
}

export async function updateFinancialGoal(updatedGoal: FinancialGoal) {
  const currentGoals = await getFinancialGoals();

  const updatedGoals = currentGoals.map((goal) =>
    goal.id === updatedGoal.id ? updatedGoal : goal,
  );

  await saveFinancialGoals(updatedGoals);

  return updatedGoals;
}

export async function deleteFinancialGoal(goalId: string) {
  const currentGoals = await getFinancialGoals();

  const updatedGoals = currentGoals.filter((goal) => goal.id !== goalId);

  await saveFinancialGoals(updatedGoals);

  return updatedGoals;
}

export async function setPrimaryFinancialGoal(goalId: string) {
  const currentGoals = await getFinancialGoals();

  const updatedGoals = currentGoals.map((goal) => ({
    ...goal,
    isPrimary: goal.id === goalId,
  }));

  await saveFinancialGoals(updatedGoals);

  return updatedGoals;
}

export async function clearFinancialGoals() {
  await AsyncStorage.removeItem(FINANCIAL_GOALS_KEY);
}
