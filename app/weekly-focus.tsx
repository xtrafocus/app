import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { BottomNav } from "../src/components/bottomnav";
import {
  FinancialDecision,
  getFinancialDecisions,
} from "../src/storage/financialDecisions";
import {
  FinancialGoal,
  getFinancialGoals,
} from "../src/storage/financialGoals";
import {
  FinancialProfile,
  getFinancialProfile,
} from "../src/storage/financialProfile";
import {
  WeeklyFocusCheckIn,
  addWeeklyFocusCheckIn,
  getWeeklyFocusCheckIns,
} from "../src/storage/weeklyFocus";
import { colors, gradients, radius, spacing } from "../src/theme/theme";

type WeeklyAction = {
  type: string;
  title: string;
  subtitle: string;
  impact: string;
  buttonText: string;
  route: string;
  params?: Record<string, string>;
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: value < 100 ? 2 : 0,
  }).format(value);
}

function getWeekId() {
  const now = new Date();
  const firstDay = new Date(now);
  const day = firstDay.getDay();
  const diff = firstDay.getDate() - day + (day === 0 ? -6 : 1);

  firstDay.setDate(diff);
  firstDay.setHours(0, 0, 0, 0);

  return firstDay.toISOString().slice(0, 10);
}

function getMonday(date: Date) {
  const d = new Date(date);

  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);

  d.setDate(diff);
  d.setHours(0, 0, 0, 0);

  return d;
}

function getWeekIdFromDate(date: Date) {
  return getMonday(date).toISOString().slice(0, 10);
}

function calculateWeeklyStreak(checkIns: WeeklyFocusCheckIn[]) {
  if (checkIns.length === 0) {
    return 0;
  }

  const uniqueWeeks = Array.from(
    new Set(checkIns.map((item) => item.weekId)),
  ).sort((a, b) => (a < b ? 1 : -1));

  let streak = 0;

  const currentMonday = getMonday(new Date());

  for (let i = 0; i < uniqueWeeks.length; i++) {
    const expectedDate = new Date(currentMonday);

    expectedDate.setDate(currentMonday.getDate() - i * 7);

    const expectedWeekId = getWeekIdFromDate(expectedDate);

    if (uniqueWeeks[i] === expectedWeekId) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

function getFocusLevel(streak: number) {
  if (streak >= 10) {
    return "Elite Focus";
  }

  if (streak >= 7) {
    return "Imparable";
  }

  if (streak >= 4) {
    return "Consistente";
  }

  if (streak >= 2) {
    return "En movimiento";
  }

  return "Reiniciando";
}

function getGoalProgress(goal: FinancialGoal) {
  if (goal.targetAmount <= 0) return 0;

  return Math.min(
    Math.round((goal.currentAmount / goal.targetAmount) * 100),
    100,
  );
}

function getRemaining(goal: FinancialGoal) {
  return Math.max(goal.targetAmount - goal.currentAmount, 0);
}

function getWeeklyContribution(goal: FinancialGoal) {
  return Math.round(((goal.monthlyContribution * 12) / 52) * 100) / 100;
}

function getGoalIcon(type: string) {
  if (type === "emergency") return "🛡️";
  if (type === "investing") return "📈";
  if (type === "home") return "🏠";
  if (type === "debt") return "🔥";

  return "🎯";
}

function buildWeeklyAction(
  profile: FinancialProfile | null,
  activeGoal: FinancialGoal | null,
  latestDecision: FinancialDecision | null,
): WeeklyAction {
  if (!profile) {
    return {
      type: "diagnostic",
      title: "Crea tu mapa financiero inicial",
      subtitle:
        "Antes de recomendarte acciones, XTRA FOCUS necesita entender tu punto de partida.",
      impact: "Obtendrás tu Focus Score y una prioridad clara.",
      buttonText: "Hacer diagnóstico",
      route: "/diagnostic",
    };
  }

  if (!activeGoal) {
    return {
      type: "create_goal",
      title: "Crea tu primer objetivo financiero",
      subtitle:
        "Tu diagnóstico ya está listo. Ahora necesitas convertir tu prioridad en una meta medible.",
      impact: "La app podrá darte acciones semanales conectadas a tu objetivo.",
      buttonText: "Crear objetivo",
      route: "/goals",
    };
  }

  const progress = getGoalProgress(activeGoal);
  const weeklyAmount = getWeeklyContribution(activeGoal);

  if (progress >= 100) {
    return {
      type: "new_goal",
      title: "Define tu siguiente meta",
      subtitle:
        "Has completado tu objetivo principal. Esta semana toca elegir el próximo movimiento.",
      impact: "Mantendrás el impulso y evitarás quedarte sin dirección.",
      buttonText: "Crear nuevo objetivo",
      route: "/goals",
    };
  }

  if (latestDecision?.tone === "bad") {
    return {
      type: "decision_review",
      title: "Revisa tu última decisión antes de gastar más",
      subtitle:
        "Tu última decisión fue marcada como delicada. Esta semana conviene proteger tu objetivo principal.",
      impact: `Evitar una compra impulsiva puede acercarte a “${activeGoal.title}”.`,
      buttonText: "Ver decisión",
      route: "/decision-detail",
      params: {
        id: latestDecision.id,
      },
    };
  }

  if (profile.score < 50) {
    return {
      type: "base_focus",
      title: "Haz un check-in de estabilidad",
      subtitle:
        "Tu Focus Score indica que lo más importante ahora es ganar control y margen.",
      impact: `Empieza actualizando el progreso de “${activeGoal.title}”.`,
      buttonText: "Actualizar objetivo",
      route: "/goal-detail",
      params: {
        id: activeGoal.id,
      },
    };
  }

  return {
    type: "goal_checkin",
    title: `Aporta ${formatMoney(weeklyAmount)} a tu objetivo principal`,
    subtitle: `Tu objetivo activo es “${activeGoal.title}”. Esta semana céntrate en avanzar una sola cosa.`,
    impact: `Te faltan ${formatMoney(
      getRemaining(activeGoal),
    )}. Mantener el ritmo semanal protege tu fecha estimada.`,
    buttonText: "Actualizar progreso",
    route: "/goal-detail",
    params: {
      id: activeGoal.id,
    },
  };
}

export default function WeeklyFocusScreen() {
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [decisions, setDecisions] = useState<FinancialDecision[]>([]);
  const [checkIns, setCheckIns] = useState<WeeklyFocusCheckIn[]>([]);
  const [feedback, setFeedback] = useState("");

  const weekId = getWeekId();

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        const savedProfile = await getFinancialProfile();
        const savedGoals = await getFinancialGoals();
        const savedDecisions = await getFinancialDecisions();
        const savedCheckIns = await getWeeklyFocusCheckIns();

        setProfile(savedProfile);
        setGoals(savedGoals);
        setDecisions(savedDecisions);
        setCheckIns(savedCheckIns);
      }

      loadData();
    }, []),
  );

  const activeGoal = goals.find((goal) => goal.isPrimary) ?? goals[0] ?? null;
  const latestDecision = decisions[0] ?? null;

  const weeklyAction = useMemo(
    () => buildWeeklyAction(profile, activeGoal, latestDecision),
    [profile, activeGoal, latestDecision],
  );

  const currentWeekCheckIn = checkIns.find((item) => item.weekId === weekId);
  const isCompleted = Boolean(currentWeekCheckIn);

  const streak = calculateWeeklyStreak(checkIns);
  const focusLevel = getFocusLevel(streak);

  const activeGoalProgress = activeGoal ? getGoalProgress(activeGoal) : 0;
  const activeGoalWeekly = activeGoal ? getWeeklyContribution(activeGoal) : 0;
  const activeGoalRemaining = activeGoal ? getRemaining(activeGoal) : 0;

  async function completeWeeklyFocus() {
    const newCheckIn: WeeklyFocusCheckIn = {
      id: `${Date.now()}`,
      weekId,
      actionType: weeklyAction.type,
      title: weeklyAction.title,
      completedAt: new Date().toISOString(),
    };

    const updated = await addWeeklyFocusCheckIn(newCheckIn);

    setCheckIns(updated);
    setFeedback("Focus semanal marcado como completado.");
  }

  function goToAction() {
    if (weeklyAction.params) {
      router.push({
        pathname: weeklyAction.route,
        params: weeklyAction.params,
      } as any);

      return;
    }

    router.push(weeklyAction.route as any);
  }

  return (
    <View style={styles.screen}>
      <LinearGradient colors={gradients.bg} style={StyleSheet.absoluteFill} />

      <View style={styles.bgOrbOne} />
      <View style={styles.bgOrbTwo} />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.headerKicker}>FOCUS SEMANAL</Text>
            <Text style={styles.headerTitle}>Una acción. Una semana.</Text>
            <Text style={styles.headerText}>
              No necesitas hacerlo todo. XTRA FOCUS elige una acción concreta
              para que avances sin saturarte.
            </Text>
            <View style={styles.streakCard}>
              <View style={styles.streakTop}>
                <Text style={styles.streakEmoji}>🔥</Text>

                <View style={styles.streakCopy}>
                  <Text style={styles.streakTitle}>
                    {streak === 0
                      ? "Empieza tu racha semanal"
                      : `${streak} semana${streak > 1 ? "s" : ""} seguida${
                          streak > 1 ? "s" : ""
                        }`}
                  </Text>

                  <Text style={styles.streakSubtitle}>{focusLevel}</Text>
                </View>
              </View>

              <Text style={styles.streakText}>
                Las pequeñas decisiones repetidas crean estabilidad financiera.
              </Text>
            </View>
          </View>

          <View style={styles.actionCard}>
            <View style={styles.actionTop}>
              <View style={styles.actionIcon}>
                <Text style={styles.actionEmoji}>
                  {activeGoal ? getGoalIcon(activeGoal.type) : "⚡"}
                </Text>
              </View>

              <View style={styles.actionCopy}>
                <Text style={styles.cardKicker}>ACCIÓN RECOMENDADA</Text>
                <Text style={styles.actionTitle}>{weeklyAction.title}</Text>
              </View>
            </View>

            <Text style={styles.actionSubtitle}>{weeklyAction.subtitle}</Text>

            <View style={styles.impactBox}>
              <Text style={styles.impactLabel}>Impacto esperado</Text>
              <Text style={styles.impactText}>{weeklyAction.impact}</Text>
            </View>

            {isCompleted ? (
              <View style={styles.completedBox}>
                <Text style={styles.completedText}>
                  Completado esta semana. Buen movimiento.
                </Text>
              </View>
            ) : null}

            {feedback ? (
              <View style={styles.feedbackBox}>
                <Text style={styles.feedbackText}>{feedback}</Text>
              </View>
            ) : null}

            <TouchableOpacity activeOpacity={0.88} onPress={goToAction}>
              <LinearGradient
                colors={gradients.main}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>
                  {weeklyAction.buttonText}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.86}
              disabled={isCompleted}
              style={[
                styles.completeButton,
                isCompleted && styles.completeButtonDisabled,
              ]}
              onPress={completeWeeklyFocus}
            >
              <Text
                style={[
                  styles.completeButtonText,
                  isCompleted && styles.completeButtonTextDisabled,
                ]}
              >
                {isCompleted
                  ? "Focus semanal completado"
                  : "Marcar como completado"}
              </Text>
            </TouchableOpacity>
          </View>

          {activeGoal ? (
            <View style={styles.goalCard}>
              <Text style={styles.cardKicker}>OBJETIVO PRINCIPAL</Text>

              <Text style={styles.goalTitle}>{activeGoal.title}</Text>

              <Text style={styles.goalText}>
                {activeGoalProgress}% completado · te faltan{" "}
                {formatMoney(activeGoalRemaining)}
              </Text>

              <View style={styles.progressTrack}>
                <LinearGradient
                  colors={gradients.main}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.progressFill,
                    { width: `${activeGoalProgress}%` },
                  ]}
                />
              </View>

              <View style={styles.goalStats}>
                <View>
                  <Text style={styles.statValue}>
                    {formatMoney(activeGoalWeekly)}
                  </Text>
                  <Text style={styles.statLabel}>ritmo semanal</Text>
                </View>

                <View>
                  <Text style={styles.statValue}>{activeGoalProgress}%</Text>
                  <Text style={styles.statLabel}>progreso</Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.goalCard}>
              <Text style={styles.cardKicker}>SIN OBJETIVO ACTIVO</Text>

              <Text style={styles.goalTitle}>
                Todavía no hay meta principal
              </Text>

              <Text style={styles.goalText}>
                Crea un objetivo para que el Focus semanal pueda convertirse en
                acciones medibles.
              </Text>
            </View>
          )}

          <View style={styles.historyCard}>
            <Text style={styles.cardKicker}>HISTORIAL</Text>

            <Text style={styles.historyTitle}>Últimos Focus completados</Text>

            {checkIns.length === 0 ? (
              <Text style={styles.historyText}>
                Todavía no has completado ningún Focus semanal.
              </Text>
            ) : (
              <View style={styles.historyList}>
                {checkIns.slice(0, 5).map((item) => (
                  <View key={item.id} style={styles.historyItem}>
                    <View>
                      <Text style={styles.historyItemTitle}>{item.title}</Text>
                      <Text style={styles.historyItemDate}>
                        Semana del {item.weekId}
                      </Text>
                    </View>

                    <Text style={styles.historyCheck}>✓</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  safeArea: {
    flex: 1,
  },

  bgOrbOne: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 999,
    left: -180,
    top: 100,
    backgroundColor: "rgba(76, 138, 255, 0.22)",
  },

  bgOrbTwo: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 999,
    right: -180,
    bottom: 100,
    backgroundColor: "rgba(155, 124, 255, 0.18)",
  },

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: 140,
  },

  header: {
    marginBottom: spacing.lg,
  },

  headerKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.7,
    marginBottom: 8,
  },

  headerTitle: {
    color: colors.text,
    fontSize: 38,
    lineHeight: 40,
    fontWeight: "900",
    letterSpacing: -2,
    marginBottom: spacing.sm,
  },

  headerText: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
  },

  actionCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
    marginBottom: spacing.lg,
  },

  actionTop: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
    marginBottom: spacing.lg,
  },

  actionIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.1)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.24)",
  },

  actionEmoji: {
    fontSize: 30,
  },

  actionCopy: {
    flex: 1,
  },

  cardKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: 9,
  },

  actionTitle: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: "900",
    letterSpacing: -1,
  },

  actionSubtitle: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: spacing.md,
  },

  impactBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.cyan,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginBottom: spacing.md,
  },

  impactLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    marginBottom: 5,
  },

  impactText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "700",
  },

  completedBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginBottom: spacing.md,
  },

  completedText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "800",
  },

  feedbackBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.cyan,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginBottom: spacing.md,
  },

  feedbackText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "800",
  },

  primaryButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },

  primaryButtonText: {
    color: "#07111f",
    fontSize: 16,
    fontWeight: "900",
  },

  completeButton: {
    minHeight: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  completeButtonDisabled: {
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  completeButtonText: {
    color: colors.cyan,
    fontSize: 15,
    fontWeight: "900",
  },

  completeButtonTextDisabled: {
    color: colors.text3,
  },

  goalCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  goalTitle: {
    color: colors.text,
    fontSize: 23,
    lineHeight: 28,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  goalText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: spacing.md,
  },

  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    marginBottom: spacing.md,
  },

  progressFill: {
    height: "100%",
    borderRadius: 999,
  },

  goalStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },

  statValue: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
  },

  statLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    marginTop: 4,
  },

  historyCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  historyTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  historyText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  historyList: {
    gap: spacing.sm,
  },

  historyItem: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },

  historyItemTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 5,
  },

  historyItemDate: {
    color: colors.text3,
    fontSize: 12,
    fontWeight: "800",
  },

  historyCheck: {
    color: colors.success,
    fontSize: 20,
    fontWeight: "900",
  },

  streakCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.16)",
    backgroundColor: "rgba(255,255,255,0.04)",
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },

  streakTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },

  streakEmoji: {
    fontSize: 34,
  },

  streakCopy: {
    flex: 1,
  },

  streakTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: 4,
  },

  streakSubtitle: {
    color: colors.cyan,
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  streakText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },
});
