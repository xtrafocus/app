import AsyncStorage from "@react-native-async-storage/async-storage";

const FINANCIAL_DECISIONS_KEY = "xtra_focus_financial_decisions";

export type DecisionTone = "good" | "medium" | "bad";

export type NeedLevel = "need" | "useful" | "want";
export type PaymentType = "cash" | "financed";

export type DecisionCategory =
  | "one_time"
  | "subscription"
  | "travel"
  | "education"
  | "tech"
  | "transport"
  | "business";

export type DecisionActionType =
  | "buy_controlled"
  | "avoid_financing"
  | "wait_plan"
  | "anti_impulse"
  | "avoid_now";

export type FinancialDecision = {
  id: string;
  title: string;
  amount: number;
  income: number;
  monthlySaving: number;
  needLevel: NeedLevel;
  paymentType: PaymentType;
  verdict: string;
  tone: DecisionTone;
  explanation: string;
  incomeImpact: number;
  savingImpact: number;
  workDays: number;
  goalDelay: number;
  activeGoalTitle?: string;
  createdAt: string;
  category?: DecisionCategory;
  recommendedAction?: string;
  actionType?: DecisionActionType;
};

export async function saveFinancialDecisions(decisions: FinancialDecision[]) {
  await AsyncStorage.setItem(
    FINANCIAL_DECISIONS_KEY,
    JSON.stringify(decisions),
  );
}

export async function getFinancialDecisions() {
  const json = await AsyncStorage.getItem(FINANCIAL_DECISIONS_KEY);

  if (!json) {
    return [];
  }

  return JSON.parse(json) as FinancialDecision[];
}

export async function addFinancialDecision(decision: FinancialDecision) {
  const currentDecisions = await getFinancialDecisions();
  const updatedDecisions = [decision, ...currentDecisions];

  await saveFinancialDecisions(updatedDecisions);

  return updatedDecisions;
}

export async function clearFinancialDecisions() {
  await AsyncStorage.removeItem(FINANCIAL_DECISIONS_KEY);
}

export async function deleteFinancialDecision(decisionId: string) {
  const currentDecisions = await getFinancialDecisions();

  const updatedDecisions = currentDecisions.filter(
    (decision) => decision.id !== decisionId,
  );

  await saveFinancialDecisions(updatedDecisions);

  return updatedDecisions;
}
