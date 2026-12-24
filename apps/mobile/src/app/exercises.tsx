import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ExerciseCard } from "../components/ExerciseCard";
import { Body, Eyebrow, Pill, Screen, Title } from "../components/ui";
import { syncActivity } from "../lib/api";
import { EXERCISES } from "../lib/fitness";
import { todayKey, toggleExercise, useStoredState } from "../lib/store";

const FILTERS = [
  { label: "All", value: 0 },
  { label: "Beginner", value: 1 },
  { label: "Intermediate", value: 2 },
  { label: "Advanced", value: 3 },
] as const;

export default function ExercisesScreen() {
  const { state, update, loaded } = useStoredState();
  const [filter, setFilter] = useState<number>(0);

  const doneToday = new Set(state.completions[todayKey()] ?? []);
  const visible = EXERCISES.filter((e) => filter === 0 || e.level === filter);

  return (
    <Screen>
      <Eyebrow>EXERCISE PANEL</Eyebrow>
      <Title>Pick one. Start small.</Title>
      <Body>
        {loaded && state.prefs
          ? "Your daily plan lives on Home — this panel is for extra movement anytime."
          : "Tap Watch tutorial for a live video guide, then mark it done."}
      </Body>

      <View style={styles.pills}>
        {FILTERS.map((f) => (
          <Pill
            key={f.label}
            title={f.label}
            selected={filter === f.value}
            onPress={() => setFilter(f.value)}
          />
        ))}
      </View>

      {visible.map((exercise) => (
        <ExerciseCard
          key={exercise.id}
          exercise={exercise}
          done={doneToday.has(exercise.id)}
          onToggle={() => {
            const next = toggleExercise(state, exercise.id);
            update(next);
            if (state.guestId) {
              const done = next.completions[todayKey()]?.includes(exercise.id) ?? false;
              void syncActivity(state.guestId, todayKey(), exercise.id, done);
            }
          }}
        />
      ))}

      <Body>
        Tutorials open on YouTube (credited in the README). Stop if anything
        hurts — this app is a companion, not a medical coach.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
