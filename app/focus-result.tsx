import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { colors, gradients, radius, spacing } from "../src/theme/theme";

export default function FocusResultScreen() {
  const params = useLocalSearchParams<{
    score?: string;
    profile?: string;
    priority?: string;
    insight?: string;
  }>();

  const score = Number(params.score ?? 64);
  const profile = params.profile ?? "Constructor de estabilidad";
  const priority =
    params.priority ?? "Construir una base financiera más sólida.";
  const insight =
    params.insight ??
    "Tu situación tiene potencial, pero necesitas convertir tus decisiones en un sistema simple y constante.";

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
            <Text style={styles.headerKicker}>DIAGNÓSTICO COMPLETADO</Text>
            <Text style={styles.title}>Tu mapa financiero inicial</Text>
            <Text style={styles.subtitle}>
              Este resultado no es una etiqueta fija. Es tu punto de partida
              para tomar mejores decisiones.
            </Text>
          </View>

          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>FOCUS SCORE</Text>

            <View style={styles.scoreRow}>
              <Text style={styles.score}>{score}</Text>
              <Text style={styles.scoreMax}>/100</Text>
            </View>

            <View style={styles.progressTrack}>
              <LinearGradient
                colors={gradients.main}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${score}%` }]}
              />
            </View>

            <View style={styles.profilePill}>
              <Text style={styles.profilePillText}>{profile}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardKicker}>TU PRIORIDAD</Text>
            <Text style={styles.cardTitle}>{priority}</Text>
            <Text style={styles.cardText}>{insight}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardKicker}>SIGUIENTE MOVIMIENTO</Text>
            <Text style={styles.cardTitle}>
              Crea tu primer objetivo activo dentro de XTRA FOCUS.
            </Text>
            <Text style={styles.cardText}>
              Empezaremos con una meta simple y medible. Después la app podrá
              recomendarte acciones semanales.
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => router.replace("/dashboard" as any)}
            >
              <LinearGradient
                colors={gradients.main}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Ir a mi dashboard</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              activeOpacity={0.88}
              onPress={() => router.replace("/diagnostic" as any)}
            >
              <Text style={styles.secondaryButtonText}>
                Repetir diagnóstico
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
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
    width: 380,
    height: 380,
    borderRadius: 999,
    left: -170,
    top: 100,
    backgroundColor: "rgba(76, 138, 255, 0.22)",
  },

  bgOrbTwo: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 999,
    right: -170,
    bottom: 80,
    backgroundColor: "rgba(155, 124, 255, 0.18)",
  },

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: 46,
  },

  header: {
    marginBottom: spacing.lg,
  },

  headerKicker: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: spacing.md,
  },

  title: {
    color: colors.text,
    fontSize: 40,
    lineHeight: 42,
    fontWeight: "900",
    letterSpacing: -2.2,
    marginBottom: spacing.md,
  },

  subtitle: {
    color: colors.text2,
    fontSize: 16,
    lineHeight: 25,
  },

  scoreCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
    marginBottom: spacing.lg,
  },

  scoreLabel: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: spacing.sm,
  },

  scoreRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: spacing.md,
  },

  score: {
    color: colors.text,
    fontSize: 82,
    lineHeight: 84,
    fontWeight: "900",
    letterSpacing: -5,
  },

  scoreMax: {
    color: colors.text3,
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 10,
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

  profilePill: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(103,232,249,0.12)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
  },

  profilePillText: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },

  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  cardKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: spacing.sm,
  },

  cardTitle: {
    color: colors.text,
    fontSize: 23,
    lineHeight: 29,
    fontWeight: "900",
    marginBottom: spacing.sm,
  },

  cardText: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
  },

  actions: {
    gap: spacing.sm,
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

  secondaryButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  secondaryButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
});
