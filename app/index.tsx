import { LinearGradient } from "expo-linear-gradient";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { colors, gradients, radius, spacing } from "../src/theme/theme";

export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <LinearGradient colors={gradients.bg} style={StyleSheet.absoluteFill} />

      <View style={styles.bgOrbOne} />
      <View style={styles.bgOrbTwo} />
      <View style={styles.gridOverlay} />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.brand}>
              <View style={styles.brandMark}>
                <Text style={styles.brandMarkText}>XF</Text>
              </View>

              <View>
                <Text style={styles.brandTop}>XTRA</Text>
                <Text style={styles.brandBottom}>FOCUS</Text>
              </View>
            </View>

            <View style={styles.headerPill}>
              <Text style={styles.headerPillText}>APP</Text>
            </View>
          </View>

          <View style={styles.hero}>
            <View style={styles.eyebrow}>
              <Text style={styles.eyebrowText}>MONEY COACH</Text>
            </View>

            <Text style={styles.title}>
              Tu siguiente mejor decisión financiera.
            </Text>

            <Text style={styles.heroText}>
              Descubre tu Focus Score, crea objetivos y recibe movimientos
              claros para mejorar tu dinero semana a semana.
            </Text>

            <View style={styles.heroChips}>
              <View style={styles.chip}>
                <Text style={styles.chipText}>Privado</Text>
              </View>

              <View style={styles.chip}>
                <Text style={styles.chipText}>Visual</Text>
              </View>

              <View style={styles.chip}>
                <Text style={styles.chipText}>Sin conectar banco</Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.86}
              onPress={() =>
                Alert.alert(
                  "Siguiente paso",
                  "Aquí irá el diagnóstico financiero inicial.",
                )
              }
            >
              <LinearGradient
                colors={gradients.main}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>
                  Crear mi mapa financiero
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              activeOpacity={0.86}
              onPress={() =>
                Alert.alert(
                  "Demo rápida",
                  "Aquí irá una vista previa del dashboard.",
                )
              }
            >
              <Text style={styles.secondaryButtonText}>Ver demo rápida</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.focusCard}>
            <View style={styles.focusTop}>
              <View>
                <Text style={styles.cardKicker}>FOCUS SCORE</Text>
                <Text style={styles.score}>64/100</Text>
              </View>

              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeText}>Estabilidad</Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <LinearGradient
                colors={gradients.main}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.progressFill}
              />
            </View>

            <Text style={styles.focusInsight}>
              Prioridad detectada: construir fondo de emergencia antes de asumir
              más riesgo financiero.
            </Text>
          </View>

          <View style={styles.nextMoveCard}>
            <Text style={styles.cardKicker}>SIGUIENTE MOVIMIENTO</Text>

            <Text style={styles.nextMoveTitle}>
              Separa 150€ esta semana para tu fondo de emergencia.
            </Text>

            <View style={styles.impactGrid}>
              <View style={styles.impactItem}>
                <Text style={styles.impactValue}>+1.800€</Text>
                <Text style={styles.impactLabel}>al año</Text>
              </View>

              <View style={styles.impactItem}>
                <Text style={styles.impactValue}>+0,9</Text>
                <Text style={styles.impactLabel}>meses de seguridad</Text>
              </View>
            </View>
          </View>

          <View style={styles.toolsGrid}>
            <View style={styles.toolCard}>
              <View style={styles.toolIcon}>
                <Text style={styles.toolEmoji}>🎯</Text>
              </View>
              <Text style={styles.toolTitle}>Objetivos</Text>
              <Text style={styles.toolText}>
                Convierte tus metas financieras en un plan visual.
              </Text>
            </View>

            <View style={styles.toolCard}>
              <View style={styles.toolIcon}>
                <Text style={styles.toolEmoji}>🧠</Text>
              </View>
              <Text style={styles.toolTitle}>Decidir</Text>
              <Text style={styles.toolText}>
                Simula compras, cambios y decisiones antes de actuar.
              </Text>
            </View>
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

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 46,
  },

  bgOrbOne: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 999,
    left: -170,
    top: 80,
    backgroundColor: "rgba(76, 138, 255, 0.22)",
  },

  bgOrbTwo: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 999,
    right: -160,
    top: 190,
    backgroundColor: "rgba(155, 124, 255, 0.18)",
  },

  gridOverlay: {
    position: "absolute",
    inset: 0,
    opacity: 0.16,
    backgroundColor: "transparent",
    borderColor: "rgba(255,255,255,0.04)",
  },

  header: {
    minHeight: 72,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(8, 16, 30, 0.72)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  brandMark: {
    width: 50,
    height: 50,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  brandMarkText: {
    color: colors.cyan,
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: -0.5,
  },

  brandTop: {
    color: colors.text2,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 3,
  },

  brandBottom: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: -1,
  },

  headerPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(110, 231, 249, 0.22)",
    backgroundColor: "rgba(255,255,255,0.03)",
  },

  headerPillText: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.4,
  },

  hero: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    marginBottom: spacing.lg,
  },

  eyebrow: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(110, 231, 249, 0.22)",
    backgroundColor: "rgba(255,255,255,0.03)",
    marginBottom: spacing.md,
  },

  eyebrowText: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.6,
  },

  title: {
    color: colors.text,
    fontSize: 43,
    lineHeight: 43,
    fontWeight: "900",
    letterSpacing: -2.5,
    marginBottom: spacing.md,
  },

  heroText: {
    color: colors.text2,
    fontSize: 16,
    lineHeight: 26,
    marginBottom: spacing.lg,
  },

  heroChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: spacing.lg,
  },

  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  chipText: {
    color: colors.text2,
    fontSize: 13,
    fontWeight: "700",
  },

  primaryButton: {
    minHeight: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },

  primaryButtonText: {
    color: "#07111f",
    fontSize: 15,
    fontWeight: "900",
  },

  secondaryButton: {
    minHeight: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  secondaryButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },

  focusCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.14)",
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  focusTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 14,
    marginBottom: spacing.md,
  },

  cardKicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
    marginBottom: 10,
  },

  score: {
    color: colors.text,
    fontSize: 52,
    lineHeight: 54,
    fontWeight: "900",
    letterSpacing: -3,
  },

  scoreBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(103,232,249,0.12)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
  },

  scoreBadgeText: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: "900",
  },

  progressTrack: {
    height: 9,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    marginBottom: spacing.md,
  },

  progressFill: {
    width: "64%",
    height: "100%",
    borderRadius: 999,
  },

  focusInsight: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  nextMoveCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  nextMoveTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "900",
    marginBottom: spacing.md,
  },

  impactGrid: {
    flexDirection: "row",
    gap: spacing.md,
  },

  impactItem: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  impactValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: -1,
  },

  impactLabel: {
    color: colors.text3,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    marginTop: 6,
    lineHeight: 17,
  },

  toolsGrid: {
    flexDirection: "row",
    gap: spacing.md,
  },

  toolCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  toolIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(103, 232, 249, 0.09)",
    marginBottom: spacing.md,
  },

  toolEmoji: {
    fontSize: 25,
  },

  toolTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 7,
  },

  toolText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 19,
  },
});
