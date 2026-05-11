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

import { BottomNav } from "../src/components/bottomnav";
import {
  FinancialDecision,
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

function getCategoryLabel(value?: FinancialDecision["category"]) {
  if (value === "subscription") return "Suscripción";
  if (value === "travel") return "Viaje";
  if (value === "education") return "Formación";
  if (value === "tech") return "Tecnología";
  if (value === "transport") return "Transporte";
  if (value === "business") return "Negocio";

  return "Compra puntual";
}

function formatDate(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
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

export default function DecisionsHistoryScreen() {
  const [decisions, setDecisions] = useState<FinancialDecision[]>([]);

  useFocusEffect(
    useCallback(() => {
      async function loadDecisions() {
        const saved = await getFinancialDecisions();
        setDecisions(saved);
      }

      loadDecisions();
    }, []),
  );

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
            <Text style={styles.topKicker}>HISTORIAL</Text>
            <Text style={styles.topTitle}>Decisiones guardadas</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.introCard}>
            <Text style={styles.cardKicker}>DECISION MEMORY</Text>

            <Text style={styles.introTitle}>
              Tu historial de decisiones financieras.
            </Text>

            <Text style={styles.introText}>
              Aquí podrás revisar compras que analizaste, veredictos anteriores
              y aprender de tus patrones.
            </Text>
          </View>

          {decisions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Aún no hay decisiones</Text>

              <Text style={styles.emptyText}>
                Analiza una compra desde “¿Puedo permitírmelo?” y guárdala para
                verla aquí.
              </Text>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => router.push("/decide" as any)}
              >
                <LinearGradient
                  colors={gradients.main}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>
                    Analizar una compra
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.decisionsList}>
              {decisions.map((decision) => {
                const toneColor = getToneColor(decision.tone);

                return (
                  <TouchableOpacity
                    key={decision.id}
                    activeOpacity={0.86}
                    style={styles.decisionCard}
                    onPress={() =>
                      router.push({
                        pathname: "/decision-detail",
                        params: {
                          id: decision.id,
                        },
                      } as any)
                    }
                  >
                    <View style={styles.decisionTop}>
                      <View>
                        <Text style={styles.decisionTitle}>
                          {decision.title}
                        </Text>

                        <Text style={styles.decisionDate}>
                          {formatDate(decision.createdAt)}
                        </Text>
                      </View>

                      <View
                        style={[styles.toneDot, { backgroundColor: toneColor }]}
                      />
                    </View>

                    <Text style={styles.amount}>
                      {formatMoney(decision.amount)}
                    </Text>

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

                    <Text style={styles.explanation}>
                      {decision.explanation}
                    </Text>

                    <View style={styles.tagsRow}>
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>
                          {getCategoryLabel(decision.category)}
                        </Text>
                      </View>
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
                    </View>

                    <View style={styles.metricsGrid}>
                      <View style={styles.metricCard}>
                        <Text style={styles.metricValue}>
                          {Math.round(decision.incomeImpact)}%
                        </Text>
                        <Text style={styles.metricLabel}>ingresos</Text>
                      </View>

                      <View style={styles.metricCard}>
                        <Text style={styles.metricValue}>
                          {decision.workDays.toFixed(1)}
                        </Text>
                        <Text style={styles.metricLabel}>días trabajo</Text>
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
                          {decision.goalDelay > 0
                            ? decision.goalDelay.toFixed(1)
                            : "—"}
                        </Text>
                        <Text style={styles.metricLabel}>meses retraso</Text>
                      </View>
                    </View>

                    {decision.activeGoalTitle ? (
                      <View style={styles.goalBox}>
                        <Text style={styles.goalText}>
                          Objetivo afectado: {decision.activeGoalTitle}
                        </Text>
                      </View>
                    ) : null}
                    <View style={styles.detailHint}>
                      <Text style={styles.detailHintText}>Ver detalle →</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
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

  introCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
    marginBottom: spacing.lg,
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
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "900",
    letterSpacing: -1.4,
    marginBottom: spacing.sm,
  },

  introText: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
  },

  emptyCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  emptyTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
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

  decisionsList: {
    gap: spacing.md,
  },

  decisionCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  decisionTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },

  decisionTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "900",
    marginBottom: 5,
  },

  decisionDate: {
    color: colors.text3,
    fontSize: 12,
    fontWeight: "800",
  },

  toneDot: {
    width: 14,
    height: 14,
    borderRadius: 999,
    marginTop: 4,
  },

  amount: {
    color: colors.text,
    fontSize: 36,
    lineHeight: 39,
    fontWeight: "900",
    letterSpacing: -1.8,
    marginBottom: spacing.sm,
  },

  verdict: {
    fontSize: 20,
    fontWeight: "900",
    marginBottom: spacing.sm,
  },

  explanation: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: spacing.md,
  },

  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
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
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.7,
    marginBottom: 5,
  },

  metricLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    lineHeight: 16,
  },

  goalBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.cyan,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  goalText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "800",
  },

  detailHint: {
    marginTop: spacing.md,
    minHeight: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  detailHintText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
  },
});
