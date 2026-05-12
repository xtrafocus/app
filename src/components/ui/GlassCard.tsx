import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { colors, radius, spacing } from "../../theme/theme";

type Props = {
  children: ReactNode;
  highlighted?: boolean;
};

export function GlassCard({ children, highlighted = false }: Props) {
  return (
    <View style={[styles.card, highlighted && styles.highlighted]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  highlighted: {
    borderColor: "rgba(103,232,249,0.18)",
    backgroundColor: colors.panel,
  },
});
