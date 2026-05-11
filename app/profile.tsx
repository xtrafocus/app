import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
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
    clearFinancialDecisions,
    getFinancialDecisions,
} from "../src/storage/financialDecisions";
import {
    FinancialGoal,
    clearFinancialGoals,
    getFinancialGoals,
} from "../src/storage/financialGoals";
import {
    FinancialProfile,
    clearFinancialProfile,
    getFinancialProfile,
} from "../src/storage/financialProfile";
import { colors, gradients, radius, spacing } from "../src/theme/theme";

function formatDate(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function ProfileScreen() {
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

  function repeatDiagnostic() {
    Alert.alert(
      "Repetir diagnóstico",
      "Podrás actualizar tu Focus Score con nuevas respuestas. Tus objetivos y decisiones guardadas no se borrarán.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Repetir",
          onPress: () => router.push("/diagnostic" as any),
        },
      ],
    );
  }

  function deleteAllData() {
    Alert.alert(
      "Borrar todos los datos",
      "Esto eliminará tu diagnóstico, objetivos y decisiones guardadas en este dispositivo. No se puede deshacer.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Borrar todo",
          style: "destructive",
          onPress: async () => {
            await clearFinancialProfile();
            await clearFinancialGoals();
            await clearFinancialDecisions();

            setProfile(null);
            setGoals([]);
            setDecisions([]);

            router.replace("/" as any);
          },
        },
      ],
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
            <Text style={styles.headerKicker}>PERFIL</Text>
            <Text style={styles.headerTitle}>Tu configuración financiera</Text>
            <Text style={styles.headerText}>
              Gestiona tu diagnóstico, revisa tu actividad y controla los datos
              guardados en este dispositivo.
            </Text>
          </View>

          <View style={styles.profileCard}>
            <Text style={styles.cardKicker}>FOCUS SCORE</Text>

            {profile ? (
              <>
                <View style={styles.scoreRow}>
                  <Text style={styles.score}>{profile.score}</Text>
                  <Text style={styles.scoreMax}>/100</Text>
                </View>

                <View style={styles.progressTrack}>
                  <LinearGradient
                    colors={gradients.main}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                      styles.progressFill,
                      { width: `${profile.score}%` },
                    ]}
                  />
                </View>

                <Text style={styles.profileName}>{profile.profile}</Text>

                <Text style={styles.profileText}>{profile.insight}</Text>

                <View style={styles.metaBox}>
                  <Text style={styles.metaLabel}>Diagnóstico creado</Text>
                  <Text style={styles.metaValue}>
                    {formatDate(profile.createdAt)}
                  </Text>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.emptyTitle}>Sin diagnóstico</Text>
                <Text style={styles.profileText}>
                  Completa el diagnóstico inicial para crear tu mapa financiero.
                </Text>

                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={() => router.push("/diagnostic" as any)}
                >
                  <LinearGradient
                    colors={gradients.main}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.primaryButton}
                  >
                    <Text style={styles.primaryButtonText}>
                      Crear diagnóstico
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{goals.length}</Text>
              <Text style={styles.statLabel}>objetivos</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statValue}>{decisions.length}</Text>
              <Text style={styles.statLabel}>decisiones</Text>
            </View>
          </View>

          {profile ? (
            <View style={styles.priorityCard}>
              <Text style={styles.cardKicker}>PRIORIDAD ACTUAL</Text>
              <Text style={styles.priorityTitle}>{profile.priority}</Text>
              <Text style={styles.profileText}>
                Esta prioridad se actualiza cuando repites el diagnóstico.
              </Text>
            </View>
          ) : null}

          <View style={styles.sectionCard}>
            <Text style={styles.cardKicker}>ACCIONES</Text>

            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.settingButton}
              onPress={repeatDiagnostic}
            >
              <View>
                <Text style={styles.settingTitle}>Repetir diagnóstico</Text>
                <Text style={styles.settingText}>
                  Actualiza tu Focus Score si tu situación ha cambiado.
                </Text>
              </View>

              <Text style={styles.settingArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.settingButton}
              onPress={() => router.push("/decisions-history" as any)}
            >
              <View>
                <Text style={styles.settingTitle}>Ver historial</Text>
                <Text style={styles.settingText}>
                  Revisa decisiones financieras guardadas.
                </Text>
              </View>

              <Text style={styles.settingArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.settingButton}
              onPress={() => router.push("/goals" as any)}
            >
              <View>
                <Text style={styles.settingTitle}>Gestionar objetivos</Text>
                <Text style={styles.settingText}>
                  Actualiza progreso o crea nuevas metas.
                </Text>
              </View>

              <Text style={styles.settingArrow}>→</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.cardKicker}>PRIVACIDAD</Text>

            <Text style={styles.privacyText}>
              En esta versión, tus datos se guardan localmente en este
              dispositivo. No hay conexión bancaria, no hay cuenta de usuario y
              no se suben datos a servidor.
            </Text>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.cardKicker}>ZONA DE RIESGO</Text>

            <TouchableOpacity
              activeOpacity={0.86}
              style={styles.dangerButton}
              onPress={deleteAllData}
            >
              <Text style={styles.dangerButtonText}>
                Borrar todos los datos
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.versionText}>XTRA FOCUS App · MVP 0.1</Text>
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

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: 140,
  },

  header: {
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
    fontSize: 34,
    lineHeight: 37,
    fontWeight: "900",
    letterSpacing: -1.8,
    marginBottom: spacing.sm,
  },

  headerText: {
    color: colors.text2,
    fontSize: 15,
    lineHeight: 24,
  },

  profileCard: {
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

  scoreRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: spacing.md,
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

  profileText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 22,
  },

  metaBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  metaLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    marginBottom: 5,
  },

  metaValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },

  emptyTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    marginBottom: spacing.sm,
  },

  primaryButton: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.lg,
  },

  primaryButtonText: {
    color: "#07111f",
    fontSize: 16,
    fontWeight: "900",
  },

  statsGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },

  statCard: {
    flex: 1,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  statValue: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -1.4,
    marginBottom: 5,
  },

  statLabel: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },

  priorityCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  priorityTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "900",
    letterSpacing: -0.8,
    marginBottom: spacing.sm,
  },

  sectionCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.lg,
  },

  settingButton: {
    minHeight: 72,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },

  settingTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 5,
  },

  settingText: {
    color: colors.text2,
    fontSize: 13,
    lineHeight: 19,
  },

  settingArrow: {
    color: colors.cyan,
    fontSize: 22,
    fontWeight: "900",
  },

  privacyText: {
    color: colors.text2,
    fontSize: 14,
    lineHeight: 23,
  },

  dangerButton: {
    minHeight: 54,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(255,125,156,0.3)",
    backgroundColor: "rgba(255,125,156,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },

  dangerButtonText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: "900",
  },

  versionText: {
    color: colors.text3,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center",
    marginTop: spacing.sm,
  },
});
