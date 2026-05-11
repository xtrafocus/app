import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { BottomNav } from "../src/components/bottomnav";

import {
  FinancialGoal,
  GoalContribution,
  deleteFinancialGoal,
  getFinancialGoals,
  setPrimaryFinancialGoal,
  updateFinancialGoal,
} from "../src/storage/financialGoals";

import { colors, gradients, radius, spacing } from "../src/theme/theme";

function parseAmount(value: string) {
  return Number(value.replace(",", ".")) || 0;
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: value < 100 ? 2 : 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getGoalIcon(type: string) {
  if (type === "emergency") return "🛡️";
  if (type === "investing") return "📈";
  if (type === "home") return "🏠";
  if (type === "debt") return "🔥";

  return "🎯";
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

function getContributionLabel(type: GoalContribution["type"]) {
  if (type === "planned") return "Aporte previsto";
  if (type === "custom") return "Aporte manual";
  return "Semana sin aporte";
}

export default function GoalDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const goalId = String(params.id ?? "");

  const [goal, setGoal] = useState<FinancialGoal | null>(null);
  const [customContribution, setCustomContribution] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editTargetAmount, setEditTargetAmount] = useState("");
  const [editCurrentAmount, setEditCurrentAmount] = useState("");
  const [editMonthlyContribution, setEditMonthlyContribution] = useState("");

  useFocusEffect(
    useCallback(() => {
      async function loadGoal() {
        const goals = await getFinancialGoals();
        const foundGoal = goals.find((item) => item.id === goalId) ?? null;

        setGoal(foundGoal);
      }

      loadGoal();
    }, [goalId]),
  );

  const stats = useMemo(() => {
    if (!goal) {
      return {
        progress: 0,
        remaining: 0,
        months: 0,
        weekly: 0,
        completed: false,
      };
    }

    const progress = getGoalProgress(goal);

    return {
      progress,
      remaining: getRemaining(goal),
      months: getRemainingMonths(goal),
      weekly: getWeeklyContribution(goal),
      completed: progress >= 100,
    };
  }, [goal]);

  function startEditing() {
    if (!goal) return;

    setEditTargetAmount(String(goal.targetAmount));
    setEditCurrentAmount(String(goal.currentAmount));
    setEditMonthlyContribution(String(goal.monthlyContribution));
    setIsEditing(true);
  }

  async function saveGoalEdition() {
    if (!goal) return;

    const newTargetAmount = parseAmount(editTargetAmount);
    const newCurrentAmount = parseAmount(editCurrentAmount);
    const newMonthlyContribution = parseAmount(editMonthlyContribution);

    if (newTargetAmount <= 0) {
      Alert.alert("Meta no válida", "La meta total debe ser mayor que 0.");
      return;
    }

    if (newCurrentAmount < 0) {
      Alert.alert(
        "Cantidad no válida",
        "La cantidad actual no puede ser negativa.",
      );
      return;
    }

    if (newCurrentAmount > newTargetAmount) {
      Alert.alert(
        "Cantidad actual demasiado alta",
        "La cantidad actual no puede superar la meta total.",
      );
      return;
    }

    if (newMonthlyContribution <= 0) {
      Alert.alert(
        "Aportación no válida",
        "La aportación mensual debe ser mayor que 0.",
      );
      return;
    }

    const updatedGoal: FinancialGoal = {
      ...goal,
      targetAmount: newTargetAmount,
      currentAmount: newCurrentAmount,
      monthlyContribution: newMonthlyContribution,
    };

    await updateFinancialGoal(updatedGoal);

    setGoal(updatedGoal);
    setIsEditing(false);
    setFeedback("Objetivo actualizado correctamente.");
  }

  function cancelEditing() {
    setIsEditing(false);
    setEditTargetAmount("");
    setEditCurrentAmount("");
    setEditMonthlyContribution("");
  }

  async function addContribution(
    amount: number,
    type: GoalContribution["type"],
  ) {
    if (!goal) return;

    const safeAmount = Math.max(amount, 0);

    const contribution: GoalContribution = {
      id: `${Date.now()}`,
      amount: safeAmount,
      type,
      date: new Date().toISOString(),
    };

    const updatedGoal: FinancialGoal = {
      ...goal,
      currentAmount: Math.min(
        goal.currentAmount + safeAmount,
        goal.targetAmount,
      ),
      contributions: [contribution, ...(goal.contributions ?? [])],
    };

    await updateFinancialGoal(updatedGoal);

    setGoal(updatedGoal);
    setCustomContribution("");

    if (type === "planned") {
      setFeedback(`Buen movimiento. Has sumado ${formatMoney(safeAmount)}.`);
    }

    if (type === "custom") {
      setFeedback(
        `Progreso actualizado. Has sumado ${formatMoney(safeAmount)}.`,
      );
    }

    if (type === "skipped") {
      setFeedback(
        "No pasa nada. Esta semana no sumamos progreso y recalculamos el ritmo.",
      );
    }
  }

  function addCustomContribution() {
    const amount = parseAmount(customContribution);

    if (amount <= 0) {
      Alert.alert("Cantidad no válida", "Introduce una cantidad mayor que 0.");
      return;
    }

    addContribution(amount, "custom");
  }

  async function markAsPrimaryGoal() {
    if (!goal) return;

    await setPrimaryFinancialGoal(goal.id);

    setGoal({
      ...goal,
      isPrimary: true,
    });

    setFeedback("Este objetivo ahora es tu objetivo principal.");
  }

  function confirmDeleteGoal() {
    if (!goal) return;

    Alert.alert(
      "Eliminar objetivo",
      `¿Seguro que quieres eliminar “${goal.title}”? Esta acción no se puede deshacer.`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await deleteFinancialGoal(goal.id);
            router.replace("/goals" as any);
          },
        },
      ],
    );
  }

  if (!goal) {
    return (
      <View style={styles.screen}>
        <LinearGradient colors={gradients.bg} style={StyleSheet.absoluteFill} />

        <SafeAreaView style={styles.safeArea}>
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>Objetivo no encontrado</Text>
            <Text style={styles.emptyText}>
              Puede que este objetivo haya sido eliminado.
            </Text>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => router.replace("/goals" as any)}
            >
              <LinearGradient
                colors={gradients.main}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Volver a objetivos</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <LinearGradient colors={gradients.bg} style={StyleSheet.absoluteFill} />

      <View style={styles.bgOrbOne} />
      <View style={styles.bgOrbTwo} />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.safeArea}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backButton}
              activeOpacity={0.85}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <View>
              <Text style={styles.topKicker}>DETALLE</Text>
              <Text style={styles.topTitle}>Objetivo financiero</Text>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.heroCard}>
              <View style={styles.heroTop}>
                <View style={styles.goalIcon}>
                  <Text style={styles.goalEmoji}>{getGoalIcon(goal.type)}</Text>
                </View>

                <View style={styles.heroCopy}>
                  <Text style={styles.cardKicker}>OBJETIVO ACTIVO</Text>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                </View>
              </View>

              <View style={styles.amountRow}>
                <Text style={styles.currentAmount}>
                  {formatMoney(goal.currentAmount)}
                </Text>
                <Text style={styles.targetAmount}>
                  de {formatMoney(goal.targetAmount)}
                </Text>
              </View>

              <View style={styles.progressTrack}>
                <LinearGradient
                  colors={gradients.main}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.progressFill, { width: `${stats.progress}%` }]}
                />
              </View>

              <Text style={styles.progressText}>
                {stats.progress}% completado
              </Text>

              <View style={styles.primaryStatusBox}>
                <Text style={styles.primaryStatusText}>
                  {goal.isPrimary
                    ? "Objetivo principal"
                    : "Este objetivo no es el principal"}
                </Text>
              </View>

              {stats.completed ? (
                <View style={styles.completedBox}>
                  <Text style={styles.completedText}>
                    Objetivo completado. Gran movimiento.
                  </Text>
                </View>
              ) : null}
              <TouchableOpacity
                activeOpacity={0.86}
                style={styles.editButton}
                onPress={startEditing}
              >
                <Text style={styles.editButtonText}>Editar objetivo</Text>
              </TouchableOpacity>

              {!goal.isPrimary ? (
                <TouchableOpacity
                  activeOpacity={0.86}
                  style={styles.primaryGoalButton}
                  onPress={markAsPrimaryGoal}
                >
                  <Text style={styles.primaryGoalButtonText}>
                    Marcar como objetivo principal
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {isEditing ? (
              <View style={styles.editCard}>
                <Text style={styles.cardKicker}>EDITAR OBJETIVO</Text>

                <Text style={styles.editTitle}>
                  Ajusta los números de tu plan.
                </Text>

                <View style={styles.editInputGroup}>
                  <Text style={styles.editLabel}>Meta total</Text>
                  <TextInput
                    value={editTargetAmount}
                    onChangeText={setEditTargetAmount}
                    placeholder="Ej: 6000"
                    placeholderTextColor="#7f92b1"
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>

                <View style={styles.editInputGroup}>
                  <Text style={styles.editLabel}>Cantidad actual</Text>
                  <TextInput
                    value={editCurrentAmount}
                    onChangeText={setEditCurrentAmount}
                    placeholder="Ej: 1500"
                    placeholderTextColor="#7f92b1"
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>

                <View style={styles.editInputGroup}>
                  <Text style={styles.editLabel}>Aportación mensual</Text>
                  <TextInput
                    value={editMonthlyContribution}
                    onChangeText={setEditMonthlyContribution}
                    placeholder="Ej: 250"
                    placeholderTextColor="#7f92b1"
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>

                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={saveGoalEdition}
                >
                  <LinearGradient
                    colors={gradients.main}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.saveEditButton}
                  >
                    <Text style={styles.saveEditButtonText}>
                      Guardar cambios
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.86}
                  style={styles.cancelEditButton}
                  onPress={cancelEditing}
                >
                  <Text style={styles.cancelEditButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>
                  {formatMoney(stats.remaining)}
                </Text>
                <Text style={styles.statLabel}>faltan</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statValue}>
                  {stats.months > 0 ? stats.months : 0}
                </Text>
                <Text style={styles.statLabel}>meses</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statValue}>
                  {formatMoney(stats.weekly)}
                </Text>
                <Text style={styles.statLabel}>semanal</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statValue}>
                  {formatMoney(goal.monthlyContribution)}
                </Text>
                <Text style={styles.statLabel}>al mes</Text>
              </View>
            </View>

            {feedback ? (
              <View style={styles.feedbackBox}>
                <Text style={styles.feedbackText}>{feedback}</Text>
              </View>
            ) : null}

            {!stats.completed ? (
              <View style={styles.checkInCard}>
                <Text style={styles.cardKicker}>CHECK-IN SEMANAL</Text>

                <Text style={styles.checkInTitle}>
                  ¿Cómo ha ido esta semana?
                </Text>

                <Text style={styles.checkInText}>
                  Tu ritmo sugerido es {formatMoney(stats.weekly)} por semana.
                  Puedes aportar lo previsto, introducir otra cantidad o marcar
                  que esta semana no has podido aportar.
                </Text>

                <TouchableOpacity
                  activeOpacity={0.86}
                  style={styles.checkInOption}
                  onPress={() => addContribution(stats.weekly, "planned")}
                >
                  <Text style={styles.checkInOptionTitle}>
                    ✅ He aportado lo previsto
                  </Text>
                  <Text style={styles.checkInOptionText}>
                    Sumaremos {formatMoney(stats.weekly)} al objetivo.
                  </Text>
                </TouchableOpacity>

                <View style={styles.customBox}>
                  <Text style={styles.checkInOptionTitle}>
                    ✏️ He aportado otra cantidad
                  </Text>

                  <TextInput
                    value={customContribution}
                    onChangeText={setCustomContribution}
                    placeholder="Ej: 100"
                    placeholderTextColor="#7f92b1"
                    keyboardType="numeric"
                    style={styles.input}
                  />

                  <TouchableOpacity
                    activeOpacity={0.86}
                    style={styles.customButton}
                    onPress={addCustomContribution}
                  >
                    <Text style={styles.customButtonText}>
                      Sumar esta cantidad
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  activeOpacity={0.86}
                  style={styles.skipButton}
                  onPress={() => addContribution(0, "skipped")}
                >
                  <Text style={styles.skipButtonText}>
                    ⏸️ No he podido aportar esta semana
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <View style={styles.historyCard}>
              <Text style={styles.cardKicker}>HISTORIAL</Text>

              <Text style={styles.historyTitle}>Aportaciones recientes</Text>

              {(goal.contributions ?? []).length === 0 ? (
                <Text style={styles.historyEmpty}>
                  Todavía no has registrado aportaciones para este objetivo.
                </Text>
              ) : (
                <View style={styles.contributionsList}>
                  {(goal.contributions ?? []).map((contribution) => (
                    <View key={contribution.id} style={styles.contributionItem}>
                      <View>
                        <Text style={styles.contributionTitle}>
                          {getContributionLabel(contribution.type)}
                        </Text>

                        <Text style={styles.contributionDate}>
                          {formatDate(contribution.date)}
                        </Text>
                      </View>

                      <Text
                        style={[
                          styles.contributionAmount,
                          contribution.type === "skipped" &&
                            styles.skippedAmount,
                        ]}
                      >
                        {contribution.type === "skipped"
                          ? "0€"
                          : `+${formatMoney(contribution.amount)}`}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.dangerCard}>
              <Text style={styles.cardKicker}>ZONA DE RIESGO</Text>

              <TouchableOpacity
                activeOpacity={0.86}
                style={styles.deleteButton}
                onPress={confirmDeleteGoal}
              >
                <Text style={styles.deleteButtonText}>Eliminar objetivo</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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

  topBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },

  backButtonText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
  },

  topKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: 4,
  },

  topTitle: {
    color: colors.text,
    fontSize: 26,
    lineHeight: 29,
    fontWeight: "900",
    letterSpacing: -1.2,
  },

  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 140,
  },

  heroCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
    marginBottom: spacing.lg,
  },

  heroTop: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
    marginBottom: spacing.lg,
  },

  goalIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.1)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.24)",
  },

  goalEmoji: {
    fontSize: 30,
  },

  heroCopy: {
    flex: 1,
  },

  cardKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: 9,
  },

  goalTitle: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: "900",
    letterSpacing: -1,
  },

  amountRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: spacing.md,
  },

  currentAmount: {
    color: colors.text,
    fontSize: 42,
    lineHeight: 45,
    fontWeight: "900",
    letterSpacing: -2.2,
  },

  targetAmount: {
    color: colors.text3,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 6,
  },

  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 999,
  },

  progressText: {
    color: colors.text2,
    fontSize: 13,
    fontWeight: "800",
    marginTop: spacing.sm,
  },

  completedBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  completedText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "800",
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },

  statCard: {
    width: "48%",
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  statValue: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.7,
    marginBottom: 5,
  },

  statLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },

  feedbackBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.cyan,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginBottom: spacing.lg,
  },

  feedbackText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "800",
  },

  checkInCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  checkInTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  checkInText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: spacing.md,
  },

  checkInOption: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.sm,
  },

  checkInOptionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 6,
  },

  checkInOptionText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 19,
  },

  customBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },

  input: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.05)",
    color: colors.text,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    fontWeight: "700",
  },

  customButton: {
    minHeight: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.1)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
  },

  customButtonText: {
    color: colors.cyan,
    fontSize: 14,
    fontWeight: "900",
  },

  skipButton: {
    minHeight: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
  },

  skipButtonText: {
    color: colors.text2,
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center",
  },

  historyCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  historyTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  historyEmpty: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  contributionsList: {
    gap: spacing.sm,
  },

  contributionItem: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    alignItems: "center",
  },

  contributionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 5,
  },

  contributionDate: {
    color: colors.text3,
    fontSize: 12,
    fontWeight: "800",
  },

  contributionAmount: {
    color: colors.success,
    fontSize: 16,
    fontWeight: "900",
  },

  skippedAmount: {
    color: colors.text3,
  },

  dangerCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  deleteButton: {
    minHeight: 54,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255,125,156,0.3)",
    backgroundColor: "rgba(255,125,156,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },

  deleteButtonText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: "900",
  },

  emptyWrap: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: "center",
  },

  emptyTitle: {
    color: colors.text,
    fontSize: 32,
    lineHeight: 35,
    fontWeight: "900",
    letterSpacing: -1.5,
    marginBottom: spacing.sm,
  },

  emptyText: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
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

  editButton: {
    marginTop: spacing.md,
    minHeight: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.1)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
  },

  editButtonText: {
    color: colors.cyan,
    fontSize: 15,
    fontWeight: "900",
  },

  editCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
    marginBottom: spacing.lg,
  },

  editTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.md,
  },

  editInputGroup: {
    marginBottom: spacing.md,
  },

  editLabel: {
    color: colors.text2,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.1,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },

  saveEditButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
  },

  saveEditButtonText: {
    color: "#07111f",
    fontSize: 16,
    fontWeight: "900",
  },

  cancelEditButton: {
    minHeight: 54,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginTop: spacing.sm,
  },

  cancelEditButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },

  primaryStatusBox: {
    alignSelf: "flex-start",
    marginTop: spacing.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  primaryStatusText: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },

  primaryGoalButton: {
    marginTop: spacing.sm,
    minHeight: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: colors.line,
  },

  primaryGoalButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },
});
