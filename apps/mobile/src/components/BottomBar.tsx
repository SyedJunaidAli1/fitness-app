import { router, usePathname } from "expo-router";
import { CalendarDays, Dumbbell, Gift, House, Trophy } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "./ui";

const TABS = [
  { path: "/", label: "Home", Icon: House },
  { path: "/exercises", label: "Workouts", Icon: Dumbbell },
  { path: "/leaderboard", label: "Friends", Icon: Trophy },
  { path: "/rewards", label: "Rewards", Icon: Gift },
  { path: "/wrapped", label: "Wrapped", Icon: CalendarDays },
] as const;

export function BottomBar() {
  const pathname = usePathname();
  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <View style={styles.bar}>
        {TABS.map(({ path, label, Icon }) => {
          const active = pathname === path;
          return (
            <Pressable
              key={path}
              accessibilityRole="tab"
              onPress={() => router.replace(path)}
              style={styles.tab}
            >
              <Icon size={20} color={active ? COLORS.accent : COLORS.secondary} />
              <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 18,
    alignItems: "center",
  },
  bar: {
    flexDirection: "row",
    backgroundColor: "rgba(14,20,16,0.92)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 8,
    width: "100%",
    maxWidth: 480,
  },
  tab: { flex: 1, alignItems: "center", gap: 3 },
  label: { fontSize: 10, fontWeight: "700", color: COLORS.secondary },
  labelActive: { color: COLORS.accent },
});
