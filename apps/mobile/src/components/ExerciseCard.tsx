import { Check, Clock, Play } from "lucide-react-native";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import type { Exercise } from "../lib/fitness";
import { Card, COLORS } from "./ui";

const LEVEL_LABEL: Record<number, string> = {
  1: "Beginner",
  2: "Intermediate",
  3: "Advanced",
};

export function ExerciseCard({
  exercise,
  done,
  onToggle,
}: {
  exercise: Exercise;
  done: boolean;
  onToggle: () => void;
}) {
  return (
    <Card style={done ? styles.doneCard : undefined}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{exercise.name}</Text>
          <Text style={styles.meta}>
            {LEVEL_LABEL[exercise.level]} · No equipment
          </Text>
        </View>
        <View style={styles.timePill}>
          <Clock size={13} color={COLORS.accent} />
          <Text style={styles.timeText}>{exercise.minutes} min</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => Linking.openURL(exercise.url)}
          style={styles.watchButton}
        >
          <Play size={14} color="#101800" />
          <Text style={styles.watchText}>Watch tutorial</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onToggle}
          style={[styles.doneButton, done && styles.doneButtonActive]}
        >
          <Check size={14} color={done ? "#101800" : COLORS.text} />
          <Text style={[styles.doneText, done && styles.doneTextActive]}>
            {done ? "Done" : "Mark done"}
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  doneCard: { borderColor: COLORS.accent },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  name: { color: COLORS.text, fontSize: 17, fontWeight: "800" },
  meta: { color: COLORS.secondary, fontSize: 13, marginTop: 3 },
  timePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(183,255,0,0.10)",
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  timeText: { color: COLORS.accent, fontSize: 12, fontWeight: "800" },
  actions: { flexDirection: "row", gap: 10, marginTop: 6 },
  watchButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.accent,
    borderRadius: 999,
    paddingVertical: 10,
  },
  watchText: { color: "#101800", fontSize: 13, fontWeight: "800" },
  doneButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 10,
  },
  doneButtonActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  doneText: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  doneTextActive: { color: "#101800" },
});
