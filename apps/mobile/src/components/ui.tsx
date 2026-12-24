import { Flame, Zap } from "lucide-react-native";
import type { ReactNode, RefObject } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Max width of the content column (phones get full width, web/tablet is centered). */
export const CONTENT_MAX_WIDTH = 520;

export const COLORS = {
  bg: "#050706",
  glow: "#101A10",
  card: "#0E1410",
  cardAlt: "#151F16",
  accent: "#B7FF00",
  text: "#F4F7F2",
  secondary: "#A4AEA5",
  border: "rgba(255,255,255,0.09)",
};

export function Screen({
  children,
  style,
  scrollRef,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  scrollRef?: RefObject<ScrollViewInstance | null>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      ref={scrollRef}
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + 14,
          paddingBottom: 116 + insets.bottom,
        },
        style,
      ]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function LimeButton({
  title,
  onPress,
  disabled,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.limeButton, disabled && styles.limeButtonDisabled]}
    >
      <Text style={styles.limeButtonText}>{title}</Text>
    </Pressable>
  );
}

export function GhostButton({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.ghostButton}>
      <Text style={styles.ghostButtonText}>{title}</Text>
    </Pressable>
  );
}

export function Pill({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.pill, selected && styles.pillSelected]}
    >
      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{title}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value * 100));
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${pct}%` }]} />
    </View>
  );
}

/** Reference header: lime logo mark + wordmark left, contextual slot right. */
export function AppHeader({ right }: { right?: ReactNode }) {
  return (
    <View style={styles.headerRow}>
      <View style={styles.logoRow}>
        <View style={styles.logoMark}>
          <Zap size={18} color="#101800" fill="#101800" />
        </View>
        <Text style={styles.wordmark}>RepUp</Text>
      </View>
      {right}
    </View>
  );
}

export function StreakPill({ days }: { days: number }) {
  return (
    <View style={styles.streakPill}>
      <Flame size={14} color={COLORS.accent} />
      <Text style={styles.streakPillText}>{days}d</Text>
    </View>
  );
}

export function SectionHeader({ title, right }: { title: string; right?: string }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {right ? <Text style={styles.sectionRight}>{right}</Text> : null}
    </View>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Body({ children }: { children: ReactNode }) {
  return <Text style={styles.body}>{children}</Text>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: {
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 18,
    gap: 14,
  },
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
    gap: 8,
  },
  limeButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  limeButtonDisabled: { opacity: 0.45 },
  limeButtonText: { color: "#101800", fontSize: 16, fontWeight: "800" },
  ghostButton: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  ghostButtonText: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  pill: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  pillSelected: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  pillText: { color: COLORS.secondary, fontSize: 13, fontWeight: "700" },
  pillTextSelected: { color: "#101800" },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  wordmark: { color: COLORS.text, fontSize: 22, fontWeight: "800" },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  streakPillText: { color: COLORS.accent, fontSize: 13, fontWeight: "800" },
  sectionRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 6,
  },
  sectionTitle: { color: COLORS.text, fontSize: 20, fontWeight: "800" },
  sectionRight: { color: COLORS.secondary, fontSize: 12 },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: COLORS.accent, borderRadius: 999 },
  eyebrow: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.6,
  },
  title: { color: COLORS.text, fontSize: 34, fontWeight: "800", lineHeight: 40 },
  body: { color: COLORS.secondary, fontSize: 15, lineHeight: 22 },
});
