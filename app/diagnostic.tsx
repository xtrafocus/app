import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { saveFinancialProfile } from "../src/storage/financialProfile";
import { colors, gradients, radius, spacing } from "../src/theme/theme";

type Option = {
  label: string;
  description: string;
  value: string;
  points: number;
};

type Question = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  options: Option[];
};

const questions: Question[] = [
  {
    id: "feeling",
    eyebrow: "PUNTO DE PARTIDA",
    title: "¿Qué sensación tienes ahora mismo con tu dinero?",
    subtitle:
      "No buscamos precisión perfecta. Buscamos entender tu momento actual.",
    options: [
      {
        label: "Voy justo y necesito ordenar todo",
        description: "Siento que el dinero se me escapa o no tengo margen.",
        value: "tight",
        points: 8,
      },
      {
        label: "Tengo control básico, pero poca estrategia",
        description:
          "No estoy mal, pero no sé cuál debería ser mi siguiente paso.",
        value: "basic",
        points: 16,
      },
      {
        label: "Ahorro, pero quiero hacerlo mejor",
        description:
          "Tengo margen y quiero empezar a tomar mejores decisiones.",
        value: "stable",
        points: 22,
      },
      {
        label: "Estoy construyendo patrimonio",
        description: "Ya pienso en inversión, objetivos y libertad financiera.",
        value: "growth",
        points: 28,
      },
    ],
  },
  {
    id: "margin",
    eyebrow: "MARGEN MENSUAL",
    title: "Después de gastos, ¿cuánto margen te suele quedar?",
    subtitle:
      "Tu margen mensual es una de las señales más importantes de salud financiera.",
    options: [
      {
        label: "Nada o casi nada",
        description: "Llego muy justo o algunos meses termino en negativo.",
        value: "none",
        points: 5,
      },
      {
        label: "Menos del 10%",
        description: "Ahorro algo, pero cualquier imprevisto me descoloca.",
        value: "low",
        points: 12,
      },
      {
        label: "Entre 10% y 25%",
        description: "Tengo margen para construir objetivos con constancia.",
        value: "medium",
        points: 22,
      },
      {
        label: "Más del 25%",
        description: "Tengo buena capacidad de ahorro e inversión.",
        value: "high",
        points: 30,
      },
    ],
  },
  {
    id: "runway",
    eyebrow: "SEGURIDAD",
    title: "Si mañana parasen tus ingresos, ¿cuánto aguantarías?",
    subtitle: "Esto mide tu colchón financiero real.",
    options: [
      {
        label: "Menos de 1 mes",
        description: "Necesito construir seguridad antes de asumir más riesgo.",
        value: "less_1",
        points: 5,
      },
      {
        label: "Entre 1 y 3 meses",
        description: "Tengo algo de base, pero todavía es frágil.",
        value: "1_3",
        points: 14,
      },
      {
        label: "Entre 3 y 6 meses",
        description: "Tengo una base bastante saludable.",
        value: "3_6",
        points: 24,
      },
      {
        label: "Más de 6 meses",
        description: "Tengo una posición sólida para planificar a largo plazo.",
        value: "more_6",
        points: 30,
      },
    ],
  },
  {
    id: "debt",
    eyebrow: "PRESIÓN FINANCIERA",
    title: "¿Qué papel tienen las deudas en tu vida ahora?",
    subtitle: "No toda deuda es igual. Lo importante es cuánto te limita.",
    options: [
      {
        label: "No tengo deudas relevantes",
        description:
          "Mi dinero no está condicionado por pagos pendientes fuertes.",
        value: "none",
        points: 28,
      },
      {
        label: "Tengo deuda manejable",
        description: "Puedo pagarla sin sentir demasiada presión.",
        value: "low",
        points: 20,
      },
      {
        label: "Tengo deuda que me limita",
        description: "Una parte importante de mi dinero se va en pagos.",
        value: "medium",
        points: 10,
      },
      {
        label: "La deuda es mi principal problema",
        description: "Necesito reducir presión antes de pensar en crecer.",
        value: "high",
        points: 3,
      },
    ],
  },
  {
    id: "investing",
    eyebrow: "CRECIMIENTO",
    title: "¿Cuál es tu relación actual con la inversión?",
    subtitle: "Esto ayuda a decidir si toca aprender, empezar o escalar.",
    options: [
      {
        label: "No invierto todavía",
        description: "Me interesa, pero no sé por dónde empezar.",
        value: "none",
        points: 8,
      },
      {
        label: "Estoy aprendiendo",
        description: "Ya entiendo conceptos básicos, pero no tengo sistema.",
        value: "learning",
        points: 15,
      },
      {
        label: "Invierto de forma simple",
        description: "Hago aportaciones o tengo una cartera básica.",
        value: "basic",
        points: 23,
      },
      {
        label: "Tengo estrategia definida",
        description: "Invierto con objetivos, horizonte y criterio.",
        value: "advanced",
        points: 30,
      },
    ],
  },
  {
    id: "goal",
    eyebrow: "DIRECCIÓN",
    title: "¿Qué quieres mejorar primero?",
    subtitle: "La app priorizará tus movimientos según tu objetivo principal.",
    options: [
      {
        label: "Dejar de ir justo",
        description: "Quiero recuperar control y respirar financieramente.",
        value: "control",
        points: 10,
      },
      {
        label: "Crear fondo de emergencia",
        description: "Quiero sentir seguridad antes de tomar más riesgo.",
        value: "emergency",
        points: 18,
      },
      {
        label: "Empezar a invertir",
        description: "Quiero que mi dinero empiece a trabajar.",
        value: "invest",
        points: 23,
      },
      {
        label: "Acelerar mi libertad financiera",
        description: "Quiero construir patrimonio con visión a largo plazo.",
        value: "freedom",
        points: 28,
      },
    ],
  },
];

export default function DiagnosticScreen() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Option>>({});

  const current = questions[step];
  const selected = answers[current.id];
  const progress = ((step + 1) / questions.length) * 100;

  const canContinue = Boolean(selected);
  const isLast = step === questions.length - 1;

  const scoreData = useMemo(() => {
    const selectedAnswers = Object.values(answers);
    const total = selectedAnswers.reduce((sum, item) => sum + item.points, 0);
    const max = questions.length * 30;
    const score = Math.round((total / max) * 100);

    let profile = "Constructor de estabilidad";
    let priority = "Construir una base financiera más sólida.";
    let insight =
      "Tu situación tiene potencial, pero necesitas convertir tus decisiones en un sistema simple y constante.";

    const debt = answers.debt?.value;
    const runway = answers.runway?.value;
    const margin = answers.margin?.value;
    const investing = answers.investing?.value;

    if (score < 40) {
      profile = "Modo claridad urgente";
      priority = "Recuperar margen mensual y reducir presión financiera.";
      insight =
        "Ahora mismo lo más importante no es invertir ni optimizar: es recuperar control, liquidez y tranquilidad.";
    } else if (score < 60) {
      profile = "Constructor de base";
      priority = "Crear seguridad financiera antes de acelerar.";
      insight =
        "Tienes una base inicial, pero necesitas reforzar tu colchón y ordenar prioridades antes de tomar decisiones grandes.";
    } else if (score < 80) {
      profile = "Constructor de estabilidad";
      priority = "Automatizar ahorro y empezar a crecer con estrategia.";
      insight =
        "Estás en un punto interesante: ya puedes pasar de sobrevivir a construir un sistema financiero más fuerte.";
    } else {
      profile = "Arquitecto de crecimiento";
      priority = "Optimizar inversión, objetivos y libertad financiera.";
      insight =
        "Tu base es sólida. El siguiente salto está en mejorar estrategia, constancia y decisiones de largo plazo.";
    }

    if (debt === "high" || debt === "medium") {
      priority = "Reducir deuda y liberar margen mensual.";
    } else if (runway === "less_1" || runway === "1_3") {
      priority = "Construir fondo de emergencia.";
    } else if (
      (margin === "medium" || margin === "high") &&
      investing === "none"
    ) {
      priority = "Preparar tu primer sistema de inversión simple.";
    }

    return {
      score,
      profile,
      priority,
      insight,
    };
  }, [answers]);

  function selectOption(option: Option) {
    setAnswers((prev) => ({
      ...prev,
      [current.id]: option,
    }));
  }

  async function goNext() {
    if (!canContinue) return;

    if (isLast) {
      const cleanAnswers: Record<string, any> = {};

      Object.entries(answers).forEach(([key, option]) => {
        cleanAnswers[key] = {
          label: option.label,
          value: option.value,
          points: option.points,
        };
      });

      await saveFinancialProfile({
        baseScore: scoreData.score,
        score: scoreData.score,

        profile: scoreData.profile,
        priority: scoreData.priority,
        insight: scoreData.insight,

        answers: cleanAnswers,

        createdAt: new Date().toISOString(),
      });

      router.push({
        pathname: "/focus-result",
        params: {
          score: String(scoreData.score),
          profile: scoreData.profile,
          priority: scoreData.priority,
          insight: scoreData.insight,
        },
      } as any);

      return;
    }

    setStep((prev) => prev + 1);
  }

  function goBack() {
    if (step === 0) {
      router.back();
      return;
    }

    setStep((prev) => prev - 1);
  }

  return (
    <View style={styles.screen}>
      <LinearGradient colors={gradients.bg} style={StyleSheet.absoluteFill} />

      <View style={styles.bgOrbOne} />
      <View style={styles.bgOrbTwo} />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>

          <View style={styles.topCenter}>
            <Text style={styles.topLabel}>Diagnóstico financiero</Text>
            <Text style={styles.topStep}>
              {step + 1} de {questions.length}
            </Text>
          </View>

          <View style={styles.fakeSpace} />
        </View>

        <View style={styles.progressTrack}>
          <LinearGradient
            colors={gradients.main}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressFill, { width: `${progress}%` }]}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.questionCard}>
            <View style={styles.eyebrow}>
              <Text style={styles.eyebrowText}>{current.eyebrow}</Text>
            </View>

            <Text style={styles.title}>{current.title}</Text>
            <Text style={styles.subtitle}>{current.subtitle}</Text>

            <View style={styles.options}>
              {current.options.map((option) => {
                const isSelected = selected?.value === option.value;

                return (
                  <TouchableOpacity
                    key={option.value}
                    activeOpacity={0.88}
                    onPress={() => selectOption(option)}
                    style={[
                      styles.optionCard,
                      isSelected && styles.optionCardSelected,
                    ]}
                  >
                    <View style={styles.optionTop}>
                      <Text style={styles.optionTitle}>{option.label}</Text>

                      <View
                        style={[
                          styles.radio,
                          isSelected && styles.radioSelected,
                        ]}
                      >
                        {isSelected && <View style={styles.radioDot} />}
                      </View>
                    </View>

                    <Text style={styles.optionDescription}>
                      {option.description}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity
            activeOpacity={0.88}
            disabled={!canContinue}
            onPress={goNext}
          >
            <LinearGradient
              colors={canContinue ? gradients.main : ["#2a3445", "#2a3445"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.nextButton,
                !canContinue && styles.nextButtonDisabled,
              ]}
            >
              <Text
                style={[
                  styles.nextButtonText,
                  !canContinue && styles.nextButtonTextDisabled,
                ]}
              >
                {isLast ? "Ver mi Focus Score" : "Continuar"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
    width: 360,
    height: 360,
    borderRadius: 999,
    left: -180,
    top: 90,
    backgroundColor: "rgba(76, 138, 255, 0.22)",
  },

  bgOrbTwo: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 999,
    right: -170,
    bottom: 120,
    backgroundColor: "rgba(155, 124, 255, 0.18)",
  },

  topBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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

  topCenter: {
    alignItems: "center",
  },

  topLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900",
  },

  topStep: {
    marginTop: 4,
    color: colors.text3,
    fontSize: 12,
    fontWeight: "700",
  },

  fakeSpace: {
    width: 44,
  },

  progressTrack: {
    height: 8,
    marginHorizontal: spacing.lg,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 999,
  },

  content: {
    padding: spacing.lg,
    paddingBottom: 120,
  },

  questionCard: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },

  eyebrow: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(110, 231, 249, 0.22)",
    backgroundColor: "rgba(255,255,255,0.03)",
    marginBottom: spacing.lg,
  },

  eyebrowText: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.6,
  },

  title: {
    color: colors.text,
    fontSize: 32,
    lineHeight: 35,
    fontWeight: "900",
    letterSpacing: -1.6,
    marginBottom: spacing.md,
  },

  subtitle: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },

  options: {
    gap: 12,
  },

  optionCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  optionCardSelected: {
    borderColor: "rgba(103,232,249,0.42)",
    backgroundColor: "rgba(103,232,249,0.1)",
  },

  optionTop: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  optionTitle: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
    lineHeight: 21,
  },

  optionDescription: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 20,
  },

  radio: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    borderColor: colors.cyan,
  },

  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: colors.cyan,
  },

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 28,
    backgroundColor: "rgba(7, 17, 31, 0.92)",
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },

  nextButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  nextButtonDisabled: {
    opacity: 0.7,
  },

  nextButtonText: {
    color: "#07111f",
    fontSize: 16,
    fontWeight: "900",
  },

  nextButtonTextDisabled: {
    color: colors.text3,
  },
});
