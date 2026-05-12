import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, radius, spacing } from "../theme/theme";

const navItems = [
  {
    label: "Panel",
    icon: "grid-outline",
    activeIcon: "grid",
    route: "/dashboard",
  },
  {
    label: "Objetivos",
    icon: "flag-outline",
    activeIcon: "flag",
    route: "/goals",
  },
  {
    label: "Decidir",
    icon: "sparkles-outline",
    activeIcon: "sparkles",
    route: "/decide",
  },
  {
    label: "Semana",
    icon: "flash-outline",
    activeIcon: "flash",
    route: "/weekly-focus",
  },
  {
    label: "Perfil",
    icon: "person-outline",
    activeIcon: "person",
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
              <Ionicons
                name={item.icon as any}
                size={22}
                color={active ? colors.cyan : colors.text3}
              />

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
    bottom: 12,
    zIndex: 50,
  },

  nav: {
    height: 66,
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
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },

  navItemActive: {
    backgroundColor: "rgba(103,232,249,0.10)",
    borderWidth: 1,
    borderColor: "rgba(103,232,249,0.28)",
  },

  icon: {
    color: colors.text3,
    fontSize: 22,
    fontWeight: "900",
  },

  iconActive: {
    color: colors.cyan,
  },

  label: {
    color: colors.text3,
    fontSize: 10,
    letterSpacing: 0.3,
    fontWeight: "800",
  },

  labelActive: {
    color: colors.text,
  },
});
