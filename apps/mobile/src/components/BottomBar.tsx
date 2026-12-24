import { router, usePathname } from "expo-router";
import { Gift, House, Sparkles, Users } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "./ui";

const TABS = [
  { path: "/", label: "Today", Icon: House },
  { path: "/leaderboard", label: "Squad", Icon: Users },
  { path: "/rewards", label: "Rewards", Icon: Gift },
  { path: "/wrapped", label: "Wrapped", Icon: Sparkles },
] as const;

export function BottomBar() {
  const pathname = usePathname();
  const activePath =
    pathname === "/exercises" ? "/" : pathname === "/leaderboard" ? "/leaderboard" : pathname;
  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <View style={styles.bar}>
        {TABS.map(({ path, label, Icon }) => {
          const active = activePath === path;
          return (
            <Pressable
              key={path}
              accessibilityRole="tab"
              onPress={() => router.replace(path)}
              style={styles.tab}
            >
              <Icon size={22} color={active ? COLORS.accent : COLORS.secondary} />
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
    left: 14,
    right: 14,
    bottom: 16,
    alignItems: "center",
  },
  bar: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 28,
    paddingVertical: 12,
    paddingHorizontal: 10,
    width: "100%",
    maxWidth: 480,
  },
  tab: { flex: 1, alignItems: "center", gap: 4 },
  label: { fontSize: 11, fontWeight: "600", color: COLORS.secondary },
  labelActive: { color: COLORS.accent, fontWeight: "800" },
});
