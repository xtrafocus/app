import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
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
  deleteFinancialDecision,
  getFinancialDecisions,
} from "../src/storage/financialDecisions";
import { colors, gradients, radius, spacing } from "../src/theme/theme";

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

function getCategoryLabel(value?: FinancialDecision["category"]) {
  if (value === "subscription") return "Suscripción";
  if (value === "travel") return "Viaje";
  if (value === "education") return "Formación";
  if (value === "tech") return "Tecnología";
  if (value === "transport") return "Transporte";
  if (value === "business") return "Negocio";

  return "Compra puntual";
}

function getToneColor(tone: FinancialDecision["tone"]) {
  if (tone === "good") return colors.success;
  if (tone === "medium") return colors.warning;
  return colors.danger;
}

function getNeedLabel(value: FinancialDecision["needLevel"]) {
  if (value === "need") return "Necesaria";
  if (value === "useful") return "Útil";
  return "Capricho";
}

function getPaymentLabel(value: FinancialDecision["paymentType"]) {
  if (value === "cash") return "Al contado";
  return "Financiado";
}

function getRecommendation(decision: FinancialDecision) {
  if (decision.tone === "good") {
    return "La compra parece asumible. Si encaja con tus prioridades, puedes hacerla sin romper tu sistema financiero.";
  }

  if (decision.tone === "medium") {
    return "Lo más inteligente sería esperar y planificarla. Puedes convertir esta compra en un mini objetivo y pagarla sin presión.";
  }

  return "Esta compra pesa demasiado sobre tu dinero ahora mismo. Considera posponerla, buscar una alternativa más barata o proteger primero tu objetivo principal.";
}

export default function DecisionDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const decisionId = String(params.id ?? "");

  const [decision, setDecision] = useState<FinancialDecision | null>(null);

  useFocusEffect(
    useCallback(() => {
      async function loadDecision() {
        const decisions = await getFinancialDecisions();
        const foundDecision =
          decisions.find((item) => item.id === decisionId) ?? null;

        setDecision(foundDecision);
      }

      loadDecision();
    }, [decisionId]),
  );

  const toneColor = useMemo(() => {
    if (!decision) return colors.cyan;

    return getToneColor(decision.tone);
  }, [decision]);

  function confirmDeleteDecision() {
    if (!decision) return;

    Alert.alert(
      "Eliminar decisión",
      "¿Seguro que quieres eliminar esta decisión guardada? Esta acción no se puede deshacer.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await deleteFinancialDecision(decision.id);
            router.replace("/decisions-history" as any);
          },
        },
      ],
    );
  }

  if (!decision) {
    return (
      <View style={styles.screen}>
        <LinearGradient colors={gradients.bg} style={StyleSheet.absoluteFill} />

        <SafeAreaView style={styles.safeArea}>
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>Decisión no encontrada</Text>
            <Text style={styles.emptyText}>
              Puede que esta decisión haya sido eliminada.
            </Text>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => router.replace("/decisions-history" as any)}
            >
              <LinearGradient
                colors={gradients.main}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>
                  Volver al historial
                </Text>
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
            <Text style={styles.topTitle}>Decisión financiera</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <View>
                <Text style={styles.cardKicker}>DECISIÓN GUARDADA</Text>
                <Text style={styles.decisionTitle}>{decision.title}</Text>
              </View>

              <View
                style={[
                  styles.toneDot,
                  {
                    backgroundColor: toneColor,
                  },
                ]}
              />
            </View>

            <Text style={styles.amount}>{formatMoney(decision.amount)}</Text>

            <Text
              style={[
                styles.verdict,
                {
                  color: toneColor,
                },
              ]}
            >
              {decision.verdict}
            </Text>

            <Text style={styles.explanation}>{decision.explanation}</Text>

            <View style={styles.tag}>
              <Text style={styles.tagText}>
                {getCategoryLabel(decision.category)}
              </Text>
            </View>

            <View style={styles.tagsRow}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>
                  {getNeedLabel(decision.needLevel)}
                </Text>
              </View>

              <View style={styles.tag}>
                <Text style={styles.tagText}>
                  {getPaymentLabel(decision.paymentType)}
                </Text>
              </View>

              <View style={styles.tag}>
                <Text style={styles.tagText}>
                  {formatDate(decision.createdAt)}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>
                {Math.round(decision.incomeImpact)}%
              </Text>
              <Text style={styles.metricLabel}>de tus ingresos</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>
                {decision.workDays.toFixed(1)}
              </Text>
              <Text style={styles.metricLabel}>días de trabajo</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>
                {decision.savingImpact > 0
                  ? `${decision.savingImpact.toFixed(1)}x`
                  : "—"}
              </Text>
              <Text style={styles.metricLabel}>ahorro mensual</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>
                {decision.goalDelay > 0 ? decision.goalDelay.toFixed(1) : "—"}
              </Text>
              <Text style={styles.metricLabel}>meses retraso</Text>
            </View>
          </View>

          {decision.activeGoalTitle ? (
            <View style={styles.goalImpactCard}>
              <Text style={styles.cardKicker}>OBJETIVO AFECTADO</Text>

              <Text style={styles.goalImpactTitle}>
                {decision.activeGoalTitle}
              </Text>

              <Text style={styles.goalImpactText}>
                Esta decisión podía retrasar tu objetivo aproximadamente{" "}
                {decision.goalDelay > 0
                  ? `${decision.goalDelay.toFixed(1)} meses`
                  : "muy poco"}
                .
              </Text>
            </View>
          ) : null}

          <View style={styles.recommendationCard}>
            <Text style={styles.cardKicker}>RECOMENDACIÓN</Text>

            <Text style={styles.recommendationTitle}>Qué haría XTRA FOCUS</Text>

            <Text style={styles.recommendationText}>
              {decision.recommendedAction ?? getRecommendation(decision)}
            </Text>
          </View>

          <View style={styles.actionsCard}>
            <Text style={styles.cardKicker}>ACCIONES</Text>

            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.secondaryButton}
              onPress={() => router.push("/decide" as any)}
            >
              <Text style={styles.secondaryButtonText}>
                Analizar otra compra
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.secondaryButton}
              onPress={() => router.push("/decisions-history" as any)}
            >
              <Text style={styles.secondaryButtonText}>
                Ver historial completo
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dangerCard}>
            <Text style={styles.cardKicker}>ZONA DE RIESGO</Text>

            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.deleteButton}
              onPress={confirmDeleteDecision}
            >
              <Text style={styles.deleteButtonText}>Eliminar decisión</Text>
            </TouchableOpacity>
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

  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },

  cardKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: 9,
  },

  decisionTitle: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: "900",
    letterSpacing: -1,
  },

  toneDot: {
    width: 16,
    height: 16,
    borderRadius: 999,
    marginTop: 4,
  },

  amount: {
    color: colors.text,
    fontSize: 48,
    lineHeight: 51,
    fontWeight: "900",
    letterSpacing: -2.4,
    marginBottom: spacing.sm,
  },

  verdict: {
    fontSize: 24,
    lineHeight: 29,
    fontWeight: "900",
    marginBottom: spacing.sm,
  },

  explanation: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: spacing.md,
  },

  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },

  tag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  tagText: {
    color: colors.text2,
    fontSize: 12,
    fontWeight: "800",
  },

  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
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
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: -0.9,
    marginBottom: 5,
  },

  metricLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    lineHeight: 16,
  },

  goalImpactCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  goalImpactTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  goalImpactText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  recommendationCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  recommendationTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  recommendationText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  actionsCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },

  secondaryButton: {
    minHeight: 54,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  secondaryButtonText: {
    color: colors.cyan,
    fontSize: 15,
    fontWeight: "900",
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
});
