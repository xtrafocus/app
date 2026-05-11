import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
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

import {
  FinancialGoal,
  GoalContribution,
  addFinancialGoal,
  getFinancialGoals,
  updateFinancialGoal,
} from "../src/storage/financialGoals";
import { colors, gradients, radius, spacing } from "../src/theme/theme";

import { BottomNav } from "../src/components/bottomnav";

const goalTypes = [
  {
    type: "emergency",
    title: "Fondo de emergencia",
    icon: "🛡️",
  },
  {
    type: "investing",
    title: "Primer capital invertido",
    icon: "📈",
  },
  {
    type: "home",
    title: "Entrada vivienda",
    icon: "🏠",
  },
  {
    type: "debt",
    title: "Salir de deuda",
    icon: "🔥",
  },
];

function parseAmount(value: string) {
  const clean = value.replace(",", ".");
  return Number(clean) || 0;
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: value < 100 ? 2 : 0,
  }).format(value);
}

function getGoalIcon(type: string) {
  return goalTypes.find((item) => item.type === type)?.icon ?? "🎯";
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

export default function GoalsScreen() {
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [selectedType, setSelectedType] = useState(goalTypes[0]);
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("");
  const [monthlyContribution, setMonthlyContribution] = useState("");

  const [activeCheckInGoalId, setActiveCheckInGoalId] = useState<string | null>(
    null,
  );
  const [customContribution, setCustomContribution] = useState("");
  const [lastActionMessage, setLastActionMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      async function loadGoals() {
        const savedGoals = await getFinancialGoals();
        setGoals(savedGoals);
      }

      loadGoals();
    }, []),
  );

  const preview = useMemo(() => {
    const target = parseAmount(targetAmount);
    const current = parseAmount(currentAmount);
    const monthly = parseAmount(monthlyContribution);

    const remaining = Math.max(target - current, 0);
    const progress =
      target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0;
    const months = monthly > 0 ? Math.ceil(remaining / monthly) : 0;

    return {
      target,
      current,
      monthly,
      remaining,
      progress,
      months,
    };
  }, [targetAmount, currentAmount, monthlyContribution]);

  const canCreate =
    preview.target > 0 &&
    preview.monthly > 0 &&
    preview.current >= 0 &&
    preview.target >= preview.current;

  async function createGoal() {
    if (!canCreate) return;

    const newGoal: FinancialGoal = {
      id: `${Date.now()}`,
      type: selectedType.type,
      title: selectedType.title,
      targetAmount: preview.target,
      currentAmount: preview.current,
      monthlyContribution: preview.monthly,
      createdAt: new Date().toISOString(),
      contributions: [],
      isPrimary: goals.length === 0,
    };

    const updated = await addFinancialGoal(newGoal);

    setGoals(updated);
    setTargetAmount("");
    setCurrentAmount("");
    setMonthlyContribution("");
    setShowCreateForm(false);

    setLastActionMessage(
      "Objetivo creado. Ahora ya puedes actualizar tu progreso cada semana.",
    );
  }

  async function addContribution(
    goal: FinancialGoal,
    amount: number,
    type: GoalContribution["type"],
  ) {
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

    const updatedGoals = await updateFinancialGoal(updatedGoal);

    setGoals(updatedGoals);
    setActiveCheckInGoalId(null);
    setCustomContribution("");

    if (type === "planned") {
      setLastActionMessage(
        `Buen movimiento. Has sumado ${formatMoney(safeAmount)} a tu objetivo.`,
      );
    }

    if (type === "custom") {
      setLastActionMessage(
        `Progreso actualizado. Has sumado ${formatMoney(safeAmount)}.`,
      );
    }

    if (type === "skipped") {
      setLastActionMessage(
        "No pasa nada. Esta semana no sumamos progreso y recalculamos tu ritmo.",
      );
    }
  }

  function handlePlannedContribution(goal: FinancialGoal) {
    const weeklyAmount = getWeeklyContribution(goal);
    addContribution(goal, weeklyAmount, "planned");
  }

  function handleCustomContribution(goal: FinancialGoal) {
    const amount = parseAmount(customContribution);

    if (amount <= 0) {
      Alert.alert("Cantidad no válida", "Introduce una cantidad mayor que 0.");
      return;
    }

    addContribution(goal, amount, "custom");
  }

  function handleSkippedContribution(goal: FinancialGoal) {
    addContribution(goal, 0, "skipped");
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
              <Text style={styles.topKicker}>OBJETIVOS</Text>
              <Text style={styles.topTitle}>Tu plan medible</Text>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.introCard}>
              <Text style={styles.cardKicker}>GOAL ENGINE</Text>

              <Text style={styles.introTitle}>
                Convierte tus metas financieras en progreso real.
              </Text>

              <Text style={styles.introText}>
                Crea un objetivo, define una aportación y actualiza tu avance
                cada semana. XTRA FOCUS recalculará el camino.
              </Text>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => setShowCreateForm((prev) => !prev)}
              >
                <LinearGradient
                  colors={gradients.main}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.createMainButton}
                >
                  <Text style={styles.createMainButtonText}>
                    {showCreateForm
                      ? "Cerrar formulario"
                      : goals.length === 0
                        ? "+ Crear mi primer objetivo"
                        : "+ Nuevo objetivo"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {lastActionMessage ? (
              <View style={styles.feedbackBox}>
                <Text style={styles.feedbackText}>{lastActionMessage}</Text>
              </View>
            ) : null}

            {showCreateForm ? (
              <View style={styles.createCard}>
                <Text style={styles.cardKicker}>CREAR OBJETIVO</Text>
                <Text style={styles.cardTitle}>
                  Elige una meta y ponle números claros.
                </Text>

                <Text style={styles.label}>Tipo de objetivo</Text>

                <View style={styles.goalTypes}>
                  {goalTypes.map((goalType) => {
                    const active = selectedType.type === goalType.type;

                    return (
                      <TouchableOpacity
                        key={goalType.type}
                        activeOpacity={0.86}
                        onPress={() => setSelectedType(goalType)}
                        style={[
                          styles.goalType,
                          active && styles.goalTypeActive,
                        ]}
                      >
                        <Text style={styles.goalTypeIcon}>{goalType.icon}</Text>
                        <Text style={styles.goalTypeText}>
                          {goalType.title}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Meta total</Text>
                  <TextInput
                    value={targetAmount}
                    onChangeText={setTargetAmount}
                    placeholder="Ej: 6000"
                    placeholderTextColor="#7f92b1"
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Cantidad actual</Text>
                  <TextInput
                    value={currentAmount}
                    onChangeText={setCurrentAmount}
                    placeholder="Ej: 1500"
                    placeholderTextColor="#7f92b1"
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Aportación mensual prevista</Text>
                  <TextInput
                    value={monthlyContribution}
                    onChangeText={setMonthlyContribution}
                    placeholder="Ej: 250"
                    placeholderTextColor="#7f92b1"
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>

                <View style={styles.previewBox}>
                  <Text style={styles.previewKicker}>PREVISIÓN</Text>

                  <View style={styles.previewRow}>
                    <Text style={styles.previewLabel}>Te falta</Text>
                    <Text style={styles.previewValue}>
                      {formatMoney(preview.remaining)}
                    </Text>
                  </View>

                  <View style={styles.previewRow}>
                    <Text style={styles.previewLabel}>Tiempo estimado</Text>
                    <Text style={styles.previewValue}>
                      {preview.months > 0 ? `${preview.months} meses` : "—"}
                    </Text>
                  </View>

                  <View style={styles.previewRow}>
                    <Text style={styles.previewLabel}>
                      Aporte semanal sugerido
                    </Text>
                    <Text style={styles.previewValue}>
                      {preview.monthly > 0
                        ? formatMoney((preview.monthly * 12) / 52)
                        : "—"}
                    </Text>
                  </View>

                  <View style={styles.progressTrack}>
                    <LinearGradient
                      colors={gradients.main}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[
                        styles.progressFill,
                        { width: `${preview.progress}%` },
                      ]}
                    />
                  </View>

                  <Text style={styles.previewProgress}>
                    {preview.progress}% completado
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.88}
                  disabled={!canCreate}
                  onPress={createGoal}
                >
                  <LinearGradient
                    colors={canCreate ? gradients.main : ["#2a3445", "#2a3445"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.primaryButton}
                  >
                    <Text
                      style={[
                        styles.primaryButtonText,
                        !canCreate && styles.primaryButtonTextDisabled,
                      ]}
                    >
                      Crear objetivo
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            ) : null}

            <Text style={styles.sectionTitle}>Mis objetivos</Text>

            {goals.length === 0 ? (
              <View style={styles.emptyGoals}>
                <Text style={styles.emptyTitle}>Aún no tienes objetivos</Text>
                <Text style={styles.emptyText}>
                  Pulsa en “Crear mi primer objetivo” para empezar. Lo ideal es
                  empezar con una meta sencilla: fondo de emergencia, deuda o
                  primer capital invertido.
                </Text>
              </View>
            ) : (
              <View style={styles.goalsList}>
                {goals.map((goal) => {
                  const progress = getGoalProgress(goal);
                  const remaining = getRemaining(goal);
                  const months = getRemainingMonths(goal);
                  const weeklyAmount = getWeeklyContribution(goal);
                  const checkInOpen = activeCheckInGoalId === goal.id;
                  const isCompleted = progress >= 100;

                  return (
                    <View key={goal.id} style={styles.savedGoalCard}>
                      <View style={styles.savedGoalTop}>
                        <View style={styles.savedGoalIcon}>
                          <Text style={styles.savedGoalEmoji}>
                            {getGoalIcon(goal.type)}
                          </Text>
                        </View>

                        <View style={styles.savedGoalCopy}>
                          <Text style={styles.savedGoalTitle}>
                            {goal.title}
                          </Text>
                          {goal.isPrimary ? (
                            <View style={styles.primaryBadge}>
                              <Text style={styles.primaryBadgeText}>
                                Principal
                              </Text>
                            </View>
                          ) : null}
                          <Text style={styles.savedGoalSubtitle}>
                            {formatMoney(goal.currentAmount)} de{" "}
                            {formatMoney(goal.targetAmount)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.progressTrack}>
                        <LinearGradient
                          colors={gradients.main}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={[
                            styles.progressFill,
                            { width: `${progress}%` },
                          ]}
                        />
                      </View>

                      <View style={styles.savedGoalStats}>
                        <View>
                          <Text style={styles.statValue}>{progress}%</Text>
                          <Text style={styles.statLabel}>progreso</Text>
                        </View>

                        <View>
                          <Text style={styles.statValue}>
                            {months > 0 ? `${months}` : isCompleted ? "0" : "—"}
                          </Text>
                          <Text style={styles.statLabel}>meses</Text>
                        </View>

                        <View>
                          <Text style={styles.statValue}>
                            {formatMoney(goal.monthlyContribution)}
                          </Text>
                          <Text style={styles.statLabel}>al mes</Text>
                        </View>
                      </View>

                      <View style={styles.goalInsightBox}>
                        <Text style={styles.goalInsightText}>
                          {isCompleted
                            ? "Objetivo completado. Gran movimiento."
                            : `Te faltan ${formatMoney(
                                remaining,
                              )}. Tu ritmo semanal sugerido es ${formatMoney(
                                weeklyAmount,
                              )}.`}
                        </Text>
                      </View>

                      <TouchableOpacity
                        activeOpacity={0.86}
                        style={styles.detailButton}
                        onPress={() =>
                          router.push({
                            pathname: "/goal-detail",
                            params: {
                              id: goal.id,
                            },
                          } as any)
                        }
                      >
                        <Text style={styles.detailButtonText}>
                          Ver detalle del objetivo
                        </Text>
                      </TouchableOpacity>

                      {!isCompleted ? (
                        <TouchableOpacity
                          activeOpacity={0.86}
                          style={styles.updateButton}
                          onPress={() =>
                            setActiveCheckInGoalId((current) =>
                              current === goal.id ? null : goal.id,
                            )
                          }
                        >
                          <Text style={styles.updateButtonText}>
                            {checkInOpen
                              ? "Cerrar actualización"
                              : "Actualizar progreso"}
                          </Text>
                        </TouchableOpacity>
                      ) : null}

                      {checkInOpen ? (
                        <View style={styles.checkInBox}>
                          <Text style={styles.checkInTitle}>
                            ¿Cómo ha ido esta semana?
                          </Text>

                          <Text style={styles.checkInText}>
                            Tu aportación semanal sugerida es{" "}
                            {formatMoney(weeklyAmount)}.
                          </Text>

                          <TouchableOpacity
                            activeOpacity={0.86}
                            style={styles.checkInOption}
                            onPress={() => handlePlannedContribution(goal)}
                          >
                            <Text style={styles.checkInOptionTitle}>
                              ✅ He aportado lo previsto
                            </Text>
                            <Text style={styles.checkInOptionText}>
                              Sumaremos {formatMoney(weeklyAmount)} al objetivo.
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
                              onPress={() => handleCustomContribution(goal)}
                            >
                              <Text style={styles.customButtonText}>
                                Sumar esta cantidad
                              </Text>
                            </TouchableOpacity>
                          </View>

                          <TouchableOpacity
                            activeOpacity={0.86}
                            style={styles.skipButton}
                            onPress={() => handleSkippedContribution(goal)}
                          >
                            <Text style={styles.skipButtonText}>
                              ⏸️ No he podido aportar esta semana
                            </Text>
                          </TouchableOpacity>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}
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

  introCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
    marginBottom: spacing.md,
  },

  cardKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: 9,
  },

  introTitle: {
    color: colors.text,
    fontSize: 29,
    lineHeight: 33,
    fontWeight: "900",
    letterSpacing: -1.4,
    marginBottom: spacing.sm,
  },

  introText: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },

  createMainButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  createMainButtonText: {
    color: "#07111f",
    fontSize: 16,
    fontWeight: "900",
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
    fontWeight: "700",
  },

  createCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
    marginBottom: spacing.xl,
  },

  cardTitle: {
    color: colors.text,
    fontSize: 26,
    lineHeight: 31,
    fontWeight: "900",
    letterSpacing: -1.1,
    marginBottom: spacing.lg,
  },

  label: {
    color: colors.text2,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.1,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },

  goalTypes: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },

  goalType: {
    minHeight: 58,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },

  goalTypeActive: {
    borderColor: "rgba(103,232,249,0.42)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  goalTypeIcon: {
    fontSize: 22,
  },

  goalTypeText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },

  inputGroup: {
    marginBottom: spacing.md,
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

  previewBox: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },

  previewKicker: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.4,
    marginBottom: spacing.md,
  },

  previewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },

  previewLabel: {
    color: colors.text2,
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },

  previewValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
  },

  progressTrack: {
    height: 9,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    marginTop: spacing.sm,
  },

  progressFill: {
    height: "100%",
    borderRadius: 999,
  },

  previewProgress: {
    color: colors.text3,
    fontSize: 12,
    fontWeight: "800",
    marginTop: spacing.sm,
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

  primaryButtonTextDisabled: {
    color: colors.text3,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },

  emptyGoals: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  emptyTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    marginBottom: spacing.sm,
  },

  emptyText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  goalsList: {
    gap: spacing.md,
  },

  savedGoalCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  savedGoalTop: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
    marginBottom: spacing.md,
  },

  savedGoalIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.09)",
    borderWidth: 1,
    borderColor: colors.line,
  },

  savedGoalEmoji: {
    fontSize: 24,
  },

  savedGoalCopy: {
    flex: 1,
  },

  savedGoalTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 5,
  },

  savedGoalSubtitle: {
    color: colors.text2,
    fontSize: 13,
    fontWeight: "700",
  },

  savedGoalStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    marginTop: spacing.md,
  },

  statValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
  },

  statLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    marginTop: 4,
  },

  goalInsightBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.cyan,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  goalInsightText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "700",
  },

  updateButton: {
    marginTop: spacing.md,
    minHeight: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.1)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
  },

  updateButtonText: {
    color: colors.cyan,
    fontSize: 15,
    fontWeight: "900",
  },

  checkInBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  checkInTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
    marginBottom: 7,
  },

  checkInText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 21,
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

  detailButton: {
    marginTop: spacing.md,
    minHeight: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: colors.line,
  },

  detailButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },

  primaryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
    backgroundColor: "rgba(103,232,249,0.1)",
    marginBottom: 5,
  },

  primaryBadgeText: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
  },
});
