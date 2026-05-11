import { router, usePathname } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { colors, radius, spacing } from "../theme/theme";

const navItems = [
  {
    label: "Panel",
    icon: "◎",
    route: "/dashboard",
  },
  {
    label: "Objetivos",
    icon: "🎯",
    route: "/goals",
  },
  {
    label: "Decidir",
    icon: "🧠",
    route: "/decide",
  },
  {
    label: "Semana",
    icon: "⚡",
    route: "/weekly-focus",
  },
  {
    label: "Perfil",
    icon: "◉",
    route: "/profile",
  },
];

export function BottomNav() {
  const pathname = usePathname();

  function goTo(route: string) {
    if (pathname === route) return;

    router.push(route as any);
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.nav}>
        {navItems.map((item) => {
          const active = pathname === item.route;

          return (
            <TouchableOpacity
              key={item.route}
              activeOpacity={0.85}
              style={[styles.navItem, active && styles.navItemActive]}
              onPress={() => goTo(item.route)}
            >
              <Text style={[styles.icon, active && styles.iconActive]}>
                {item.icon}
              </Text>

              <Text style={[styles.label, active && styles.labelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: spacing.md,
    right: spacing.md,
    bottom: 18,
    zIndex: 50,
  },

  nav: {
    minHeight: 74,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "rgba(8, 16, 30, 0.92)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 8,
  },

  navItem: {
    flex: 1,
    minHeight: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },

  navItemActive: {
    backgroundColor: "rgba(103,232,249,0.12)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
  },

  icon: {
    color: colors.text3,
    fontSize: 18,
    fontWeight: "900",
  },

  iconActive: {
    color: colors.cyan,
  },

  label: {
    color: colors.text3,
    fontSize: 11,
    fontWeight: "800",
  },

  labelActive: {
    color: colors.text,
  },
});
