import { router, usePathname } from "expo-router";
import { Gift, House, Sparkles, Users } from "lucide-react-native";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, CONTENT_MAX_WIDTH } from "./ui";

const TABS = [
  { path: "/", label: "Today", Icon: House },
  { path: "/leaderboard", label: "Squad", Icon: Users },
  { path: "/rewards", label: "Rewards", Icon: Gift },
  { path: "/wrapped", label: "Wrapped", Icon: Sparkles },
] as const;

export function BottomBar() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const activePath = pathname === "/exercises" ? "/" : pathname;
  return (
    <View
      style={[styles.wrap, { bottom: Math.max(insets.bottom, 10) + 8 }]}
      pointerEvents="box-none"
    >
      <View style={styles.bar}>
        {TABS.map(({ path, label, Icon }) => {
          const active = activePath === path;
          return (
            <Pressable
              key={path}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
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
    alignItems: "center",
  },
  bar: {
    flexDirection: "row",
    backgroundColor: "rgba(14,20,16,0.82)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 28,
    paddingVertical: 12,
    paddingHorizontal: 10,
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH - 36,
    ...(Platform.OS === "web"
      ? ({ backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" } as object)
      : null),
  },
  tab: { flex: 1, alignItems: "center", gap: 4 },
  label: { fontSize: 11, fontWeight: "600", color: COLORS.secondary },
  labelActive: { color: COLORS.accent, fontWeight: "800" },
});
