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

import { BottomNav } from "../src/components/bottomnav";
import { addFinancialDecision } from "../src/storage/financialDecisions";
import {
  FinancialGoal,
  getFinancialGoals,
} from "../src/storage/financialGoals";
import { colors, gradients, radius, spacing } from "../src/theme/theme";

type NeedLevel = "need" | "useful" | "want";
type PaymentType = "cash" | "financed";
type DecisionCategory =
  | "one_time"
  | "subscription"
  | "travel"
  | "education"
  | "tech"
  | "transport"
  | "business";

type DecisionActionType =
  | "buy_controlled"
  | "avoid_financing"
  | "wait_plan"
  | "anti_impulse"
  | "avoid_now";

const decisionCategories = [
  {
    value: "one_time",
    title: "Compra puntual",
    description: "Una compra concreta de una sola vez.",
    icon: "🛍️",
  },
  {
    value: "subscription",
    title: "Suscripción",
    description: "Pago mensual o recurrente.",
    icon: "🔁",
  },
  {
    value: "travel",
    title: "Viaje",
    description: "Escapada, vacaciones o experiencia.",
    icon: "✈️",
  },
  {
    value: "education",
    title: "Formación",
    description: "Curso, máster, libro o aprendizaje.",
    icon: "🎓",
  },
  {
    value: "tech",
    title: "Tecnología",
    description: "Móvil, portátil, gadgets o equipo.",
    icon: "💻",
  },
  {
    value: "transport",
    title: "Transporte",
    description: "Coche, moto, bici o movilidad.",
    icon: "🚗",
  },
  {
    value: "business",
    title: "Negocio",
    description: "Herramienta, inversión o proyecto.",
    icon: "💼",
  },
] as const;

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

function getGoalDelayMonths(amount: number, goal: FinancialGoal | null) {
  if (!goal || goal.monthlyContribution <= 0) {
    return 0;
  }

  return amount / goal.monthlyContribution;
}

export default function DecideScreen() {
  const [goals, setGoals] = useState<FinancialGoal[]>([]);

  const [decisionName, setDecisionName] = useState("");
  const [category, setCategory] = useState<DecisionCategory>("one_time");
  const [amount, setAmount] = useState("");
  const [income, setIncome] = useState("");
  const [monthlySaving, setMonthlySaving] = useState("");

  const [needLevel, setNeedLevel] = useState<NeedLevel>("want");
  const [paymentType, setPaymentType] = useState<PaymentType>("cash");
  const [savedMessage, setSavedMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      async function loadGoals() {
        const savedGoals = await getFinancialGoals();
        setGoals(savedGoals);
      }

      loadGoals();
    }, []),
  );

  const activeGoal = goals.find((goal) => goal.isPrimary) ?? goals[0] ?? null;

  const result = useMemo(() => {
    const purchaseAmount = parseAmount(amount);
    const monthlyIncome = parseAmount(income);
    const saving = parseAmount(monthlySaving);

    const incomeImpact =
      monthlyIncome > 0 ? (purchaseAmount / monthlyIncome) * 100 : 0;

    const savingImpact = saving > 0 ? purchaseAmount / saving : 0;

    const workDays =
      monthlyIncome > 0 ? purchaseAmount / (monthlyIncome / 30) : 0;

    const goalDelay = getGoalDelayMonths(purchaseAmount, activeGoal);

    let risk = 0;

    if (incomeImpact > 50) risk += 35;
    else if (incomeImpact > 25) risk += 25;
    else if (incomeImpact > 10) risk += 12;

    if (savingImpact > 2) risk += 25;
    else if (savingImpact > 1) risk += 16;
    else if (savingImpact > 0.5) risk += 8;

    if (needLevel === "want") risk += 14;
    if (needLevel === "useful") risk += 6;

    if (paymentType === "financed") risk += 18;

    if (activeGoal && goalDelay > 2) risk += 15;
    else if (activeGoal && goalDelay > 1) risk += 8;

    // Ajustes inteligentes por categoría
    if (category === "subscription") {
      risk += 8;
    }

    if (category === "education") {
      risk -= 8;
    }

    if (category === "business") {
      risk -= 5;
    }

    if (category === "tech" && needLevel === "want") {
      risk += 8;
    }

    if (category === "transport" && paymentType === "financed") {
      risk += 10;
    }

    if (category === "travel" && savingImpact > 1) {
      risk += 8;
    }

    risk = Math.max(risk, 0);

    let verdict = "Adelante con control";
    let tone: "good" | "medium" | "bad" = "good";
    let actionType: DecisionActionType = "buy_controlled";
    let explanation =
      "La decisión parece asumible según tus datos. Puedes hacerla, pero sin romper tu sistema de ahorro.";
    let recommendedAction =
      "Compra solo si mantienes tu ahorro previsto y no reduces tu avance hacia el objetivo principal.";

    if (paymentType === "financed" && risk <= 45) {
      verdict = "Puedes hacerlo, pero sin financiar";
      tone = "medium";
      actionType = "avoid_financing";
      explanation =
        "La compra podría ser asumible, pero financiarla añade presión mensual y reduce flexibilidad.";
      recommendedAction =
        "Si realmente la quieres, intenta pagarla al contado o crear un mini objetivo antes de comprar.";
    }

    if (risk > 28) {
      verdict = "Espera y crea un plan";
      tone = "medium";
      actionType = "wait_plan";
      explanation =
        "La decisión no es necesariamente mala, pero pesa lo suficiente como para planificarla mejor.";
      recommendedAction =
        "Convierte esta compra en un mini objetivo y espera unas semanas antes de decidir.";
    }

    if (risk > 45 && needLevel === "want") {
      verdict = "Activa modo anti-impulso";
      tone = "medium";
      actionType = "anti_impulse";
      explanation =
        "La compra tiene señales de impulso o impacto elevado. Lo más inteligente es ganar tiempo antes de actuar.";
      recommendedAction =
        "Espera 7 días. Si después sigues queriéndola y no rompe tu objetivo principal, vuelve a analizarla.";
    }

    if (risk > 60) {
      verdict = "Mejor no ahora";
      tone = "bad";
      actionType = "avoid_now";
      explanation =
        "Esta decisión puede afectar demasiado a tu margen, tu ahorro o tu objetivo principal.";
      recommendedAction =
        "Pospón la compra, busca una alternativa más barata o prioriza tu objetivo principal esta semana.";
    }

    if (category === "subscription" && purchaseAmount > 0) {
      const annualCost = purchaseAmount * 12;

      recommendedAction = `Recuerda que esta suscripción equivale a ${formatMoney(
        annualCost,
      )} al año. Cancélala si no aporta valor real.`;

      if (monthlyIncome > 0 && annualCost > monthlyIncome * 0.5) {
        verdict = "Espera y crea un plan";
        tone = "medium";
        actionType = "wait_plan";
        explanation =
          "Aunque parezca pequeña cada mes, esta suscripción tiene un coste anual relevante.";
      }
    }

    if (category === "education" && risk <= 45) {
      verdict = "Adelante con control";
      tone = "good";
      actionType = "buy_controlled";
      explanation =
        "La formación puede ser una buena decisión si mejora tus habilidades, ingresos o empleabilidad.";
      recommendedAction =
        "Hazla si tienes claro cómo la vas a aplicar y no compromete tu fondo de emergencia.";
    }

    if (purchaseAmount <= 0 || monthlyIncome <= 0) {
      verdict = "Introduce tus datos";
      tone = "medium";
      actionType = "wait_plan";
      explanation =
        "Añade el importe de la decisión y tus ingresos mensuales para calcular el impacto real.";
      recommendedAction =
        "Completa los datos principales para recibir una recomendación útil.";
    }

    return {
      purchaseAmount,
      monthlyIncome,
      saving,
      incomeImpact,
      savingImpact,
      workDays,
      goalDelay,
      risk,
      verdict,
      tone,
      explanation,
      category,
      recommendedAction,
      actionType,
    };
  }, [
    amount,
    income,
    monthlySaving,
    needLevel,
    paymentType,
    category,
    activeGoal,
  ]);

  const verdictColor =
    result.tone === "good"
      ? colors.success
      : result.tone === "medium"
        ? colors.warning
        : colors.danger;

  async function saveDecision() {
    if (result.purchaseAmount <= 0 || result.monthlyIncome <= 0) {
      Alert.alert(
        "Faltan datos",
        "Introduce al menos el importe de la compra y tus ingresos mensuales.",
      );
      return;
    }

    const fallbackTitle =
      needLevel === "need"
        ? "Compra necesaria"
        : needLevel === "useful"
          ? "Compra útil"
          : "Compra impulsiva";

    const title = decisionName.trim() || fallbackTitle;

    await addFinancialDecision({
      id: `${Date.now()}`,
      title,
      amount: result.purchaseAmount,
      income: result.monthlyIncome,
      monthlySaving: result.saving,
      needLevel,
      paymentType,
      category,
      verdict: result.verdict,
      tone: result.tone,
      explanation: result.explanation,
      recommendedAction: result.recommendedAction,
      actionType: result.actionType,
      incomeImpact: result.incomeImpact,
      savingImpact: result.savingImpact,
      workDays: result.workDays,
      goalDelay: result.goalDelay,
      activeGoalTitle: activeGoal?.title,
      createdAt: new Date().toISOString(),
    });

    setSavedMessage(`Decisión ${title} guardada en tu historial.`);
    setDecisionName("");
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
              <Text style={styles.topKicker}>DECISION LAB</Text>
              <Text style={styles.topTitle}>¿Puedo permitírmelo?</Text>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.heroCard}>
              <Text style={styles.cardKicker}>COMPRA INTELIGENTE</Text>

              <Text style={styles.heroTitle}>
                Antes de comprar, mira el impacto real.
              </Text>

              <Text style={styles.heroText}>
                XTRA FOCUS no te dice solo “sí” o “no”: te enseña cuánto pesa
                esa compra sobre tu dinero, tus días de trabajo y tus objetivos.
              </Text>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.cardKicker}>DATOS DE LA COMPRA</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nombre de la compra</Text>
                <TextInput
                  value={decisionName}
                  onChangeText={setDecisionName}
                  placeholder="Ej: iPhone, viaje, portátil..."
                  placeholderTextColor="#7f92b1"
                  style={styles.input}
                />
              </View>

              <Text style={styles.label}>Tipo de decisión</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
              >
                {decisionCategories.map((item) => {
                  const active = category === item.value;

                  return (
                    <TouchableOpacity
                      key={item.value}
                      activeOpacity={0.86}
                      onPress={() => setCategory(item.value)}
                      style={[
                        styles.categoryCard,
                        active && styles.categoryCardActive,
                      ]}
                    >
                      <Text style={styles.categoryIcon}>{item.icon}</Text>
                      <Text style={styles.categoryTitle}>{item.title}</Text>
                      <Text style={styles.categoryText}>
                        {item.description}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Importe de la compra</Text>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="Ej: 600"
                  placeholderTextColor="#7f92b1"
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Ingresos netos mensuales</Text>
                <TextInput
                  value={income}
                  onChangeText={setIncome}
                  placeholder="Ej: 2400"
                  placeholderTextColor="#7f92b1"
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Ahorro mensual habitual</Text>
                <TextInput
                  value={monthlySaving}
                  onChangeText={setMonthlySaving}
                  placeholder="Ej: 400"
                  placeholderTextColor="#7f92b1"
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>

              <Text style={styles.label}>Tipo de compra</Text>

              <View style={styles.optionsGrid}>
                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => setNeedLevel("need")}
                  style={[
                    styles.optionButton,
                    needLevel === "need" && styles.optionButtonActive,
                  ]}
                >
                  <Text style={styles.optionTitle}>Necesaria</Text>
                  <Text style={styles.optionText}>
                    Algo importante o urgente.
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => setNeedLevel("useful")}
                  style={[
                    styles.optionButton,
                    needLevel === "useful" && styles.optionButtonActive,
                  ]}
                >
                  <Text style={styles.optionTitle}>Útil</Text>
                  <Text style={styles.optionText}>
                    Mejora tu vida o trabajo.
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => setNeedLevel("want")}
                  style={[
                    styles.optionButton,
                    needLevel === "want" && styles.optionButtonActive,
                  ]}
                >
                  <Text style={styles.optionTitle}>Capricho</Text>
                  <Text style={styles.optionText}>Deseo, ocio o impulso.</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Forma de pago</Text>

              <View style={styles.paymentRow}>
                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => setPaymentType("cash")}
                  style={[
                    styles.paymentButton,
                    paymentType === "cash" && styles.optionButtonActive,
                  ]}
                >
                  <Text style={styles.optionTitle}>Al contado</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.86}
                  onPress={() => setPaymentType("financed")}
                  style={[
                    styles.paymentButton,
                    paymentType === "financed" && styles.optionButtonActive,
                  ]}
                >
                  <Text style={styles.optionTitle}>Financiado</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.resultCard}>
              <Text style={styles.cardKicker}>VEREDICTO</Text>

              <Text style={[styles.verdict, { color: verdictColor }]}>
                {result.verdict}
              </Text>

              <Text style={styles.resultExplanation}>{result.explanation}</Text>

              <View style={styles.recommendationBox}>
                <Text style={styles.recommendationLabel}>
                  Acción recomendada
                </Text>
                <Text style={styles.recommendationText}>
                  {result.recommendedAction}
                </Text>
              </View>

              <View style={styles.metricsGrid}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>
                    {result.incomeImpact > 0
                      ? `${Math.round(result.incomeImpact)}%`
                      : "—"}
                  </Text>
                  <Text style={styles.metricLabel}>de tus ingresos</Text>
                </View>

                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>
                    {result.workDays > 0
                      ? `${result.workDays.toFixed(1)}`
                      : "—"}
                  </Text>
                  <Text style={styles.metricLabel}>días de trabajo</Text>
                </View>

                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>
                    {result.savingImpact > 0
                      ? `${result.savingImpact.toFixed(1)}x`
                      : "—"}
                  </Text>
                  <Text style={styles.metricLabel}>tu ahorro mensual</Text>
                </View>

                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>
                    {activeGoal && result.goalDelay > 0
                      ? `${result.goalDelay.toFixed(1)}`
                      : "—"}
                  </Text>
                  <Text style={styles.metricLabel}>meses de retraso</Text>
                </View>
              </View>

              {activeGoal ? (
                <View style={styles.goalImpactBox}>
                  <Text style={styles.goalImpactTitle}>
                    Impacto sobre tu objetivo activo
                  </Text>

                  <Text style={styles.goalImpactText}>
                    Si usas este dinero en la compra, tu objetivo “
                    {activeGoal.title}” podría retrasarse aproximadamente{" "}
                    {result.goalDelay > 0
                      ? `${result.goalDelay.toFixed(1)} meses`
                      : "muy poco"}
                    .
                  </Text>
                </View>
              ) : (
                <View style={styles.goalImpactBox}>
                  <Text style={styles.goalImpactTitle}>
                    Todavía no tienes objetivo activo
                  </Text>

                  <Text style={styles.goalImpactText}>
                    Cuando crees un objetivo, XTRA FOCUS podrá calcular cuánto
                    retrasa cada compra tu meta principal.
                  </Text>
                </View>
              )}
              {savedMessage ? (
                <View style={styles.savedBox}>
                  <Text style={styles.savedText}>{savedMessage}</Text>
                </View>
              ) : null}

              <TouchableOpacity activeOpacity={0.88} onPress={saveDecision}>
                <LinearGradient
                  colors={gradients.main}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.saveButton}
                >
                  <Text style={styles.saveButtonText}>
                    Guardar esta decisión
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.88}
                style={styles.historyButton}
                onPress={() => router.push("/decisions-history" as any)}
              >
                <Text style={styles.historyButtonText}>
                  Ver historial de decisiones
                </Text>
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
    top: 90,
    backgroundColor: "rgba(76, 138, 255, 0.22)",
  },

  bgOrbTwo: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 999,
    right: -180,
    bottom: 120,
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
    marginBottom: spacing.md,
  },

  cardKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: 9,
  },

  heroTitle: {
    color: colors.text,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "900",
    letterSpacing: -1.4,
    marginBottom: spacing.sm,
  },

  heroText: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
  },

  formCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.md,
  },

  inputGroup: {
    marginBottom: spacing.md,
  },

  label: {
    color: colors.text2,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.1,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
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

  optionsGrid: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },

  optionButton: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  optionButtonActive: {
    borderColor: "rgba(103,232,249,0.42)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  optionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 5,
  },

  optionText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 19,
  },

  paymentRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },

  paymentButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },

  resultCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
  },

  verdict: {
    fontSize: 36,
    lineHeight: 39,
    fontWeight: "900",
    letterSpacing: -1.8,
    marginBottom: spacing.sm,
  },

  resultExplanation: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },

  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  metricCard: {
    width: "48%",
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  metricValue: {
    color: colors.text,
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: 5,
  },

  metricLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    lineHeight: 16,
  },

  goalImpactBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.cyan,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  goalImpactTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 7,
  },

  goalImpactText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 21,
  },

  savedBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  savedText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "800",
  },

  saveButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.md,
  },

  saveButtonText: {
    color: "#07111f",
    fontSize: 16,
    fontWeight: "900",
  },

  historyButton: {
    minHeight: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  historyButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },

  categoryScroll: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
  },

  categoryCard: {
    width: 150,
    minHeight: 132,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  categoryCardActive: {
    borderColor: "rgba(103,232,249,0.42)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  categoryIcon: {
    fontSize: 24,
    marginBottom: spacing.sm,
  },

  categoryTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 5,
  },

  categoryText: {
    color: colors.text2,
    fontSize: 12,
    lineHeight: 17,
  },

  recommendationBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.cyan,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginBottom: spacing.md,
  },

  recommendationLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    marginBottom: 6,
  },

  recommendationText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "700",
  },
});
