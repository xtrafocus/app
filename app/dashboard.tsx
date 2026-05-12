import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { GlassCard } from "../src/components/ui/GlassCard";

import {
  FinancialProfile,
  getFinancialProfile,
} from "../src/storage/financialProfile";

import {
  FinancialGoal,
  getFinancialGoals,
} from "../src/storage/financialGoals";

import {
  FinancialDecision,
  getFinancialDecisions,
} from "../src/storage/financialDecisions";

import { BottomNav } from "../src/components/bottomnav";

import { colors, gradients, radius, spacing } from "../src/theme/theme";

import { calculateDynamicScore } from "../src/storage/financialProfile";

function formatMoney(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: value < 100 ? 2 : 0,
  }).format(value);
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

function getRemainingMonths(goal: FinancialGoal) {
  const remaining = getRemaining(goal);

  if (goal.monthlyContribution <= 0 || remaining <= 0) {
    return 0;
  }

  return Math.ceil(remaining / goal.monthlyContribution);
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

function getDecisionToneColor(tone: FinancialDecision["tone"]) {
  if (tone === "good") return colors.success;
  if (tone === "medium") return colors.warning;
  return colors.danger;
}

function formatShortDate(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export default function DashboardScreen() {
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [decisions, setDecisions] = useState<FinancialDecision[]>([]);

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        const savedProfile = await getFinancialProfile();
        const savedGoals = await getFinancialGoals();
        const savedDecisions = await getFinancialDecisions();

        setProfile(savedProfile);
        setGoals(savedGoals);
        setDecisions(savedDecisions);
      }
      loadData();
    }, []),
  );

  if (!profile) {
    return (
      <View style={styles.screen}>
        <LinearGradient colors={gradients.bg} style={StyleSheet.absoluteFill} />

        <SafeAreaView style={styles.safeArea}>
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Aún no tienes mapa financiero</Text>
            <Text style={styles.emptyText}>
              Completa el diagnóstico inicial para crear tu Focus Score y
              recibir tu primer plan.
            </Text>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => router.replace("/diagnostic" as any)}
            >
              <LinearGradient
                colors={gradients.main}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Crear diagnóstico</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const score = calculateDynamicScore({
    baseScore: profile.score,
    goals,
    decisions,
  });
  const activeGoal = goals.find((goal) => goal.isPrimary) ?? goals[0] ?? null;
  const activeGoalProgress = activeGoal ? getGoalProgress(activeGoal) : 0;
  const activeGoalRemaining = activeGoal ? getRemaining(activeGoal) : 0;
  const activeGoalMonths = activeGoal ? getRemainingMonths(activeGoal) : 0;
  const activeGoalWeekly = activeGoal ? getWeeklyContribution(activeGoal) : 0;
  const latestDecision = decisions[0] ?? null;
  const latestDecisionColor = latestDecision
    ? getDecisionToneColor(latestDecision.tone)
    : colors.cyan;

  const timelineSteps = [
    {
      id: "profile",
      title: "Diagnóstico completado",
      status: profile ? "done" : "locked",
    },
    {
      id: "goal",
      title: activeGoal
        ? "Objetivo principal creado"
        : "Crea tu primer objetivo",
      status: activeGoal ? "done" : "active",
    },
    {
      id: "weekly",
      title: "Completa tu Focus semanal",
      status: decisions.length > 0 ? "active" : "locked",
    },
    {
      id: "score",
      title: "Llega a Focus Score 60",
      status: score >= 60 ? "done" : "locked",
    },
  ];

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
            <View>
              <Text style={styles.headerKicker}>XTRA FOCUS</Text>
              <Text style={styles.headerTitle}>Tu panel financiero</Text>
            </View>

            <TouchableOpacity
              style={styles.profileButton}
              activeOpacity={0.85}
              onPress={() => router.push("/diagnostic" as any)}
            >
              <Text style={styles.profileButtonText}>Revisar</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push("/weekly-focus" as any)}
          >
            <GlassCard highlighted>
              <View style={styles.scoreTop}>
                <View>
                  <Text style={styles.cardKicker}>FOCUS SCORE</Text>

                  <View style={styles.scoreRow}>
                    <Text style={styles.score}>{score}</Text>
                    <Text style={styles.scoreMax}>/100</Text>
                  </View>
                </View>

                <View style={styles.scoreStatus}>
                  <Text style={styles.scoreStatusText}>
                    {score < 40
                      ? "Urgente"
                      : score < 60
                        ? "Base"
                        : score < 80
                          ? "Estable"
                          : "Avanzado"}
                  </Text>
                </View>
              </View>

              <View style={styles.progressTrack}>
                <LinearGradient
                  colors={gradients.main}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progressFill, { width: `${score}%` }]}
                />
              </View>

              <Text style={styles.profileName}>{profile.profile}</Text>
              <Text style={styles.scoreInsight}>{profile.insight}</Text>
              <View style={styles.timeline}>
                <Text style={styles.timelineTitle}>Tu progreso</Text>

                {timelineSteps.map((step) => {
                  const active = step.status === "active";
                  const done = step.status === "done";

                  return (
                    <View key={step.id} style={styles.timelineItem}>
                      <View
                        style={[
                          styles.timelineDot,
                          done && styles.timelineDotDone,
                          active && styles.timelineDotActive,
                        ]}
                      />

                      <Text
                        style={[
                          styles.timelineText,
                          done && styles.timelineTextDone,
                          active && styles.timelineTextActive,
                        ]}
                      >
                        {step.title}
                      </Text>
                    </View>
                  );
                })}
              </View>
              <Text style={styles.scoreCardCTA}>🔥 Abrir Focus semanal</Text>
            </GlassCard>
          </TouchableOpacity>

          <View style={{ marginTop: spacing.lg }} />

          <GlassCard>
            <Text style={styles.cardKicker}>PRIORIDAD ACTUAL</Text>
            <Text style={styles.priorityTitle}>{profile.priority}</Text>
            <Text style={styles.priorityText}>
              Esta es la zona donde XTRA FOCUS cree que puedes generar más
              impacto ahora mismo.
            </Text>
          </GlassCard>

          <View style={{ marginTop: spacing.lg }} />

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => router.push("/goals" as any)}
          >
            <GlassCard>
              <View style={styles.nextMoveIcon}>
                <Text style={styles.nextMoveEmoji}>
                  {activeGoal ? getGoalIcon(activeGoal.type) : "⚡"}
                </Text>
              </View>

              <View style={styles.nextMoveCopy}>
                <Text style={styles.cardKicker}>
                  {activeGoal ? "OBJETIVO ACTIVO" : "SIGUIENTE MOVIMIENTO"}
                </Text>

                <Text style={styles.nextMoveTitle}>
                  {activeGoal
                    ? activeGoal.title
                    : "Crea tu primer objetivo activo."}
                </Text>

                <Text style={styles.nextMoveText}>
                  {activeGoal
                    ? `${activeGoalProgress}% completado. Te faltan ${formatMoney(
                        activeGoalRemaining,
                      )}.`
                    : "Elige una meta concreta para convertir tu prioridad en pasos semanales."}
                </Text>

                {activeGoal ? (
                  <View style={styles.dashboardGoalPreview}>
                    <View style={styles.dashboardProgressTrack}>
                      <LinearGradient
                        colors={gradients.main}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[
                          styles.dashboardProgressFill,
                          { width: `${activeGoalProgress}%` },
                        ]}
                      />
                    </View>

                    <View style={styles.dashboardGoalStats}>
                      <View>
                        <Text style={styles.dashboardStatValue}>
                          {formatMoney(activeGoalWeekly)}
                        </Text>
                        <Text style={styles.dashboardStatLabel}>semanal</Text>
                      </View>

                      <View>
                        <Text style={styles.dashboardStatValue}>
                          {activeGoalMonths > 0 ? activeGoalMonths : 0}
                        </Text>
                        <Text style={styles.dashboardStatLabel}>meses</Text>
                      </View>
                    </View>
                  </View>
                ) : null}
              </View>
            </GlassCard>
          </TouchableOpacity>

          <View style={{ marginTop: spacing.lg }} />
          <Text style={styles.sectionTitle}>Acciones rápidas</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity
              activeOpacity={0.86}
              style={{ flex: 1 }}
              onPress={() => router.push("/goals" as any)}
            >
              <GlassCard>
                <View style={styles.actionIcon}>
                  <Text style={styles.actionEmoji}>🎯</Text>
                </View>

                <Text style={styles.actionTitle}>
                  {activeGoal ? "Ver objetivos" : "Crear objetivo"}
                </Text>

                <Text style={styles.actionText}>
                  {activeGoal
                    ? "Actualiza tu progreso o crea una nueva meta."
                    : "Fondo de emergencia, inversión, vivienda o deuda."}
                </Text>
              </GlassCard>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.86}
              style={{ flex: 1 }}
              onPress={() => router.push("/decide" as any)}
            >
              <GlassCard>
                <View style={styles.actionIcon}>
                  <Text style={styles.actionEmoji}>🧠</Text>
                </View>

                <Text style={styles.actionTitle}>Decidir algo</Text>

                <Text style={styles.actionText}>
                  Simula una compra, cambio o decisión importante.
                </Text>
              </GlassCard>
            </TouchableOpacity>
          </View>
          <GlassCard>
            <View style={styles.latestDecisionHeader}>
              <View>
                <Text style={styles.cardKicker}>ÚLTIMA DECISIÓN</Text>

                <Text style={styles.latestDecisionTitle}>
                  {latestDecision
                    ? latestDecision.title
                    : "Aún no has guardado decisiones"}
                </Text>
              </View>

              {latestDecision ? (
                <View
                  style={[
                    styles.latestDecisionDot,
                    { backgroundColor: latestDecisionColor },
                  ]}
                />
              ) : null}
            </View>

            {latestDecision ? (
              <>
                <Text style={styles.latestDecisionAmount}>
                  {formatMoney(latestDecision.amount)}
                </Text>

                <Text
                  style={[
                    styles.latestDecisionVerdict,
                    { color: latestDecisionColor },
                  ]}
                >
                  {latestDecision.verdict}
                </Text>

                <Text style={styles.latestDecisionText}>
                  Guardada el {formatShortDate(latestDecision.createdAt)}. Esta
                  compra representaba aproximadamente{" "}
                  {Math.round(latestDecision.incomeImpact)}% de tus ingresos
                  mensuales.
                </Text>

                <TouchableOpacity
                  activeOpacity={0.86}
                  style={styles.latestDecisionButton}
                  onPress={() => router.push("/decisions-history" as any)}
                >
                  <Text style={styles.latestDecisionButtonText}>
                    Ver historial de decisiones
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.latestDecisionText}>
                  Usa “Decidir algo” para analizar una compra y guardarla aquí.
                  Así podrás ver tus patrones antes de gastar.
                </Text>

                <TouchableOpacity
                  activeOpacity={0.86}
                  style={styles.latestDecisionButton}
                  onPress={() => router.push("/decide" as any)}
                >
                  <Text style={styles.latestDecisionButtonText}>
                    Analizar una compra
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </GlassCard>

          <View style={{ marginTop: spacing.lg }} />

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => router.push("/weekly-focus" as any)}
          >
            <GlassCard>
              <Text style={styles.cardKicker}>FOCUS SEMANAL</Text>

              <Text style={styles.weekTitle}>
                Esta semana no busques hacerlo todo.
              </Text>

              <Text style={styles.weekText}>
                Abre tu Focus semanal y completa una sola acción recomendada por
                XTRA FOCUS.
              </Text>

              <View style={styles.weekButton}>
                <Text style={styles.weekButtonText}>Abrir Focus semanal →</Text>
              </View>
            </GlassCard>
          </TouchableOpacity>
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
    top: 80,
    backgroundColor: "rgba(76, 138, 255, 0.22)",
  },

  bgOrbTwo: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 999,
    right: -180,
    bottom: 80,
    backgroundColor: "rgba(155, 124, 255, 0.18)",
  },

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: 110,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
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
    fontSize: 32,
    lineHeight: 35,
    fontWeight: "900",
    letterSpacing: -1.8,
  },

  profileButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  profileButtonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
  },

  scoreCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
    marginBottom: spacing.lg,
  },

  scoreTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.md,
  },

  cardKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: 9,
  },

  scoreRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },

  score: {
    color: colors.text,
    fontSize: 72,
    lineHeight: 74,
    fontWeight: "900",
    letterSpacing: -4,
  },

  scoreMax: {
    color: colors.text3,
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 9,
  },

  scoreStatus: {
    alignSelf: "flex-start",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
    backgroundColor: "rgba(103,232,249,0.12)",
  },

  scoreStatusText: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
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

  profileName: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 8,
  },

  scoreInsight: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  priorityTitle: {
    color: colors.text,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  priorityText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  nextMoveIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.1)",
    borderWidth: 1,
    borderColor: colors.line,
  },

  nextMoveEmoji: {
    fontSize: 25,
  },

  nextMoveCopy: {
    flex: 1,
  },

  nextMoveTitle: {
    color: colors.text,
    fontSize: 21,
    lineHeight: 27,
    fontWeight: "900",
    marginBottom: 8,
  },

  nextMoveText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.md,
  },

  actionGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },

  actionCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.09)",
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: spacing.md,
  },

  actionEmoji: {
    fontSize: 24,
  },

  actionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 7,
  },

  actionText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 19,
  },

  weekCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  weekTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "900",
    marginBottom: spacing.sm,
  },

  weekText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  emptyState: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: "center",
  },

  emptyTitle: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 37,
    fontWeight: "900",
    letterSpacing: -1.8,
    marginBottom: spacing.md,
  },

  emptyText: {
    color: colors.text2,
    fontSize: 16,
    lineHeight: 25,
    marginBottom: spacing.lg,
  },

  primaryButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  primaryButtonText: {
    color: "#07111f",
    fontSize: 16,
    fontWeight: "900",
  },
  dashboardGoalPreview: {
    marginTop: spacing.md,
  },

  dashboardProgressTrack: {
    height: 9,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    marginBottom: spacing.md,
  },

  dashboardProgressFill: {
    height: "100%",
    borderRadius: 999,
  },

  dashboardGoalStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },

  dashboardStatValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },

  dashboardStatLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    marginTop: 4,
  },

  latestDecisionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },

  latestDecisionTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
  },

  latestDecisionDot: {
    width: 14,
    height: 14,
    borderRadius: 999,
    marginTop: 4,
  },

  latestDecisionAmount: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 37,
    fontWeight: "900",
    letterSpacing: -1.6,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },

  latestDecisionVerdict: {
    fontSize: 18,
    fontWeight: "900",
    marginBottom: spacing.sm,
  },

  latestDecisionText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: spacing.md,
  },

  latestDecisionButton: {
    minHeight: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  latestDecisionButtonText: {
    color: colors.cyan,
    fontSize: 15,
    fontWeight: "900",
  },

  weekButton: {
    marginTop: spacing.md,
    minHeight: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  weekButtonText: {
    color: colors.cyan,
    fontSize: 14,
    fontWeight: "900",
  },

  scoreCardCTA: {
    marginTop: spacing.md,
    color: colors.cyan,
    fontSize: 14,
    fontWeight: "900",
  },

  timeline: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: spacing.sm,
  },

  timelineTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 4,
  },

  timelineItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  timelineDotDone: {
    backgroundColor: colors.success,
  },

  timelineDotActive: {
    backgroundColor: colors.cyan,
  },

  timelineText: {
    color: colors.text3,
    fontSize: 13,
    fontWeight: "700",
  },

  timelineTextDone: {
    color: colors.text2,
  },

  timelineTextActive: {
    color: colors.text,
  },
});
