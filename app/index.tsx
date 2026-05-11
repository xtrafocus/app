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

import {
  FinancialProfile,
  getFinancialProfile,
} from "../src/storage/financialProfile";
import { colors, gradients, radius, spacing } from "../src/theme/theme";

const onboardingSlides = [
  {
    kicker: "CLARIDAD FINANCIERA",
    title: "Toma mejores decisiones con tu dinero.",
    text: "XTRA FOCUS te ayuda a entender qué hacer ahora, qué evitar y cómo avanzar sin sentirte perdido.",
    icon: "◎",
  },
  {
    kicker: "FOCUS SCORE",
    title: "Descubre tu punto de partida real.",
    text: "Responde un diagnóstico breve y recibe una puntuación simple para entender tu situación financiera.",
    icon: "◉",
  },
  {
    kicker: "OBJETIVOS Y DECISIONES",
    title: "Convierte intención en progreso.",
    text: "Crea objetivos, actualiza avances y analiza compras antes de tomar decisiones que afecten tu futuro.",
    icon: "✦",
  },
];

export default function HomeScreen() {
  const [savedProfile, setSavedProfile] = useState<FinancialProfile | null>(
    null,
  );
  const [loaded, setLoaded] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  useFocusEffect(
    useCallback(() => {
      async function loadProfile() {
        const profile = await getFinancialProfile();

        setSavedProfile(profile);
        setLoaded(true);
      }

      loadProfile();
    }, []),
  );

  const currentSlide = onboardingSlides[slideIndex];
  const isLastSlide = slideIndex === onboardingSlides.length - 1;

  function goNext() {
    if (isLastSlide) {
      router.push("/diagnostic" as any);
      return;
    }

    setSlideIndex((prev) => prev + 1);
  }

  function goBack() {
    if (slideIndex === 0) return;

    setSlideIndex((prev) => prev - 1);
  }

  if (!loaded) {
    return (
      <View style={styles.screen}>
        <LinearGradient colors={gradients.bg} style={StyleSheet.absoluteFill} />

        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingWrap}>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>XF</Text>
            </View>

            <Text style={styles.loadingBrand}>XTRA FOCUS</Text>
            <Text style={styles.loadingText}>
              Preparando tu mapa financiero...
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (savedProfile) {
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
              <View style={styles.brand}>
                <View style={styles.brandMark}>
                  <Text style={styles.brandMarkText}>XF</Text>
                </View>

                <View>
                  <Text style={styles.brandTop}>XTRA</Text>
                  <Text style={styles.brandBottom}>FOCUS</Text>
                </View>
              </View>
            </View>

            <View style={styles.welcomeCard}>
              <Text style={styles.kicker}>BIENVENIDO DE NUEVO</Text>

              <Text style={styles.welcomeTitle}>
                Tu plan financiero sigue activo.
              </Text>

              <Text style={styles.welcomeText}>
                Continúa desde tu dashboard para revisar objetivos, decisiones y
                tu siguiente movimiento.
              </Text>

              <View style={styles.scoreBox}>
                <Text style={styles.scoreLabel}>FOCUS SCORE</Text>

                <View style={styles.scoreRow}>
                  <Text style={styles.score}>{savedProfile.score}</Text>
                  <Text style={styles.scoreMax}>/100</Text>
                </View>

                <View style={styles.progressTrack}>
                  <LinearGradient
                    colors={gradients.main}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                      styles.progressFill,
                      { width: `${savedProfile.score}%` },
                    ]}
                  />
                </View>

                <Text style={styles.profileName}>{savedProfile.profile}</Text>
                <Text style={styles.profilePriority}>
                  Prioridad: {savedProfile.priority}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => router.push("/dashboard" as any)}
              >
                <LinearGradient
                  colors={gradients.main}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>
                    Continuar mi plan
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.86}
                style={styles.secondaryButton}
                onPress={() => router.push("/diagnostic" as any)}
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
            <View style={styles.brand}>
              <View style={styles.brandMark}>
                <Text style={styles.brandMarkText}>XF</Text>
              </View>

              <View>
                <Text style={styles.brandTop}>XTRA</Text>
                <Text style={styles.brandBottom}>FOCUS</Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.skipButton}
              onPress={() => router.push("/diagnostic" as any)}
            >
              <Text style={styles.skipButtonText}>Saltar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.onboardingCard}>
            <View style={styles.bigIcon}>
              <Text style={styles.bigIconText}>{currentSlide.icon}</Text>
            </View>

            <Text style={styles.kicker}>{currentSlide.kicker}</Text>

            <Text style={styles.title}>{currentSlide.title}</Text>

            <Text style={styles.subtitle}>{currentSlide.text}</Text>

            <View style={styles.previewPanel}>
              {slideIndex === 0 ? (
                <>
                  <Text style={styles.previewKicker}>NEXT MOVE</Text>
                  <Text style={styles.previewTitle}>
                    Tu siguiente mejor decisión.
                  </Text>
                  <Text style={styles.previewText}>
                    La app prioriza qué acción tiene más impacto ahora mismo.
                  </Text>
                </>
              ) : null}

              {slideIndex === 1 ? (
                <>
                  <Text style={styles.previewKicker}>FOCUS SCORE</Text>
                  <View style={styles.demoScoreRow}>
                    <Text style={styles.demoScore}>72</Text>
                    <Text style={styles.demoScoreMax}>/100</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <LinearGradient
                      colors={gradients.main}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[styles.progressFill, { width: "72%" }]}
                    />
                  </View>
                </>
              ) : null}

              {slideIndex === 2 ? (
                <>
                  <Text style={styles.previewKicker}>SISTEMA ACTIVO</Text>

                  <View style={styles.miniRow}>
                    <Text style={styles.miniIcon}>🎯</Text>
                    <View style={styles.miniCopy}>
                      <Text style={styles.miniTitle}>Objetivos</Text>
                      <Text style={styles.miniText}>
                        Mide avances y recalcula fechas.
                      </Text>
                    </View>
                  </View>

                  <View style={styles.miniRow}>
                    <Text style={styles.miniIcon}>🧠</Text>
                    <View style={styles.miniCopy}>
                      <Text style={styles.miniTitle}>Decisiones</Text>
                      <Text style={styles.miniText}>
                        Analiza compras antes de actuar.
                      </Text>
                    </View>
                  </View>
                </>
              ) : null}
            </View>

            <View style={styles.dotsRow}>
              {onboardingSlides.map((slide, index) => {
                const active = index === slideIndex;

                return (
                  <View
                    key={slide.kicker}
                    style={[styles.dot, active && styles.dotActive]}
                  />
                );
              })}
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                activeOpacity={0.86}
                style={[
                  styles.backSlideButton,
                  slideIndex === 0 && styles.backSlideButtonDisabled,
                ]}
                onPress={goBack}
                disabled={slideIndex === 0}
              >
                <Text
                  style={[
                    styles.backSlideButtonText,
                    slideIndex === 0 && styles.backSlideButtonTextDisabled,
                  ]}
                >
                  Atrás
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={goNext}
                style={styles.nextWrap}
              >
                <LinearGradient
                  colors={gradients.main}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.nextButton}
                >
                  <Text style={styles.nextButtonText}>
                    {isLastSlide ? "Crear mi mapa" : "Continuar"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.disclaimer}>
            Información orientativa. No sustituye asesoramiento financiero,
            fiscal, legal ni de inversión.
          </Text>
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
    bottom: 120,
    backgroundColor: "rgba(155, 124, 255, 0.18)",
  },

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 48,
  },

  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },

  loadingBrand: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -1,
    marginTop: spacing.md,
  },

  loadingText: {
    color: colors.text2,
    fontSize: 14,
    fontWeight: "700",
    marginTop: spacing.sm,
    textAlign: "center",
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

  skipButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  skipButtonText: {
    color: colors.text2,
    fontSize: 13,
    fontWeight: "800",
  },

  onboardingCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
  },

  bigIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(103,232,249,0.1)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.24)",
    marginBottom: spacing.lg,
  },

  bigIconText: {
    color: colors.cyan,
    fontSize: 34,
    fontWeight: "900",
  },

  kicker: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.7,
    marginBottom: spacing.sm,
  },

  title: {
    color: colors.text,
    fontSize: 39,
    lineHeight: 41,
    fontWeight: "900",
    letterSpacing: -2.2,
    marginBottom: spacing.md,
  },

  subtitle: {
    color: colors.text2,
    fontSize: 16,
    lineHeight: 25,
    marginBottom: spacing.lg,
  },

  previewPanel: {
    minHeight: 172,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  previewKicker: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: spacing.sm,
  },

  previewTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  previewText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  demoScoreRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: spacing.md,
  },

  demoScore: {
    color: colors.text,
    fontSize: 62,
    lineHeight: 64,
    fontWeight: "900",
    letterSpacing: -3,
  },

  demoScoreMax: {
    color: colors.text3,
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 8,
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

  miniRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },

  miniIcon: {
    fontSize: 28,
  },

  miniCopy: {
    flex: 1,
  },

  miniTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 4,
  },

  miniText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 19,
  },

  dotsRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginBottom: spacing.lg,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  dotActive: {
    width: 28,
    backgroundColor: colors.cyan,
  },

  actionsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },

  backSlideButton: {
    width: 96,
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  backSlideButtonDisabled: {
    opacity: 0.45,
  },

  backSlideButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },

  backSlideButtonTextDisabled: {
    color: colors.text3,
  },

  nextWrap: {
    flex: 1,
  },

  nextButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  nextButtonText: {
    color: "#07111f",
    fontSize: 16,
    fontWeight: "900",
  },

  disclaimer: {
    color: colors.text3,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: spacing.lg,
  },

  welcomeCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
  },

  welcomeTitle: {
    color: colors.text,
    fontSize: 38,
    lineHeight: 40,
    fontWeight: "900",
    letterSpacing: -2,
    marginBottom: spacing.md,
  },

  welcomeText: {
    color: colors.text2,
    fontSize: 16,
    lineHeight: 25,
    marginBottom: spacing.lg,
  },

  scoreBox: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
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
    fontSize: 66,
    lineHeight: 68,
    fontWeight: "900",
    letterSpacing: -4,
  },

  scoreMax: {
    color: colors.text3,
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 8,
  },

  profileName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 7,
  },

  profilePriority: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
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

  secondaryButton: {
    minHeight: 56,
    borderRadius: 16,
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
});
