import { Flame, Snowflake } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { ExerciseCard } from "../components/ExerciseCard";
import {
  Body,
  Card,
  COLORS,
  Eyebrow,
  LimeButton,
  Pill,
  ProgressBar,
  Screen,
  Title,
} from "../components/ui";
import { createGuest, createUuid, fetchActivity, syncActivity } from "../lib/api";
import { plannedExercises, type Level, type Prefs } from "../lib/fitness";
import {
  computeStreaks,
  todayKey,
  toggleExercise,
  useStoredState,
} from "../lib/store";

const GOALS = ["Build a habit", "Get stronger", "Feel energetic", "Have fun with friends"];

export default function HomeScreen() {
  const { state, update, loaded } = useStoredState();
  const [draft, setDraft] = useState<Prefs>({
    level: 1,
    minutes: 10,
    goal: GOALS[0],
  });
  const [usernameDraft, setUsernameDraft] = useState("");

  // Restore server activities once per guest (e.g. on a new device),
  // merging them with whatever is already stored locally.
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const mergedForRef = useRef<string | null>(null);
  useEffect(() => {
    const guestId = state.guestId;
    if (!guestId || !state.prefs || mergedForRef.current === guestId) return;
    mergedForRef.current = guestId;
    fetchActivity(guestId, todayKey()).then((server) => {
      if (!server) return;
      const current = stateRef.current;
      const completions = { ...current.completions };
      for (const [date, ids] of Object.entries(server.completions)) {
        completions[date] = [...new Set([...(completions[date] ?? []), ...ids])];
      }
      const completedDays = [
        ...new Set([...current.completedDays, ...server.completedDays]),
      ].sort();
      update({ ...current, completions, completedDays });
    });
  }, [state.guestId, state.prefs, update]);

  if (!loaded) {
    return (
      <Screen>
        <Body>Loading your plan…</Body>
      </Screen>
    );
  }

  if (!state.prefs) {
    return (
      <Screen>
        <Eyebrow>START IN ONE MINUTE</Eyebrow>
        <Title>Your plan, built around you</Title>
        <Body>Three quick questions. No account, nothing to install.</Body>

        <Card>
          <Text style={styles.label}>1. Pick a username for the leaderboard</Text>
          <TextInput
            value={usernameDraft}
            onChangeText={setUsernameDraft}
            placeholder="e.g. Alex_Moves"
            placeholderTextColor={COLORS.secondary}
            autoCapitalize="none"
            maxLength={24}
            style={styles.input}
          />
          <Body>No password — this creates a guest profile on the server.</Body>
        </Card>

        <Card>
          <Text style={styles.label}>2. Your starting level</Text>
          <View style={styles.pills}>
            <Pill title="Beginner" selected={draft.level === 1} onPress={() => setDraft({ ...draft, level: 1 as Level })} />
            <Pill title="Intermediate" selected={draft.level === 2} onPress={() => setDraft({ ...draft, level: 2 as Level })} />
          </View>
        </Card>

        <Card>
          <Text style={styles.label}>3. Time you have today</Text>
          <View style={styles.pills}>
            <Pill title="5 min" selected={draft.minutes === 5} onPress={() => setDraft({ ...draft, minutes: 5 })} />
            <Pill title="10 min" selected={draft.minutes === 10} onPress={() => setDraft({ ...draft, minutes: 10 })} />
            <Pill title="20 min" selected={draft.minutes === 20} onPress={() => setDraft({ ...draft, minutes: 20 })} />
          </View>
        </Card>

        <Card>
          <Text style={styles.label}>4. What are you aiming for?</Text>
          <View style={styles.pills}>
            {GOALS.map((goal) => (
              <Pill
                key={goal}
                title={goal}
                selected={draft.goal === goal}
                onPress={() => setDraft({ ...draft, goal })}
              />
            ))}
          </View>
        </Card>

        <LimeButton
          title="Get my plan"
          disabled={usernameDraft.trim().length < 2}
          onPress={() => {
            const guestId = createUuid();
            const username = usernameDraft.trim();
            update({ ...state, prefs: draft, guestId, username });
            void createGuest({
              id: guestId,
              username,
              level: draft.level,
              minutes: draft.minutes,
              goal: draft.goal,
            });
          }}
        />
        <Body>All exercises use no equipment, so your living room is enough.</Body>
      </Screen>
    );
  }

  const plan = plannedExercises(state.prefs);
  const doneToday = new Set(state.completions[todayKey()] ?? []);
  const doneCount = plan.filter((e) => doneToday.has(e.id)).length;
  const allDone = doneCount === plan.length;
  const streaks = computeStreaks(state.completedDays);
  const now = new Date();
  const nowTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  return (
    <Screen>
      <Eyebrow>ONE SMALL STEP TODAY</Eyebrow>
      <Title>{state.prefs.minutes} minutes is enough</Title>

      <Card style={styles.streakCard}>
        <View style={styles.streakRow}>
          <Flame size={30} color={COLORS.accent} />
          <Text style={styles.streakNumber}>{streaks.current}</Text>
          <View>
            <Text style={styles.streakLabel}>day streak</Text>
            <Text style={styles.streakSub}>
              Longest: {streaks.longest} · Total days: {state.completedDays.length}
              {state.username ? ` · ${state.username}` : ""}
            </Text>
          </View>
        </View>
        <View style={styles.freezeRow}>
          <Snowflake size={14} color={COLORS.secondary} />
          <Text style={styles.freezeText}>
            {streaks.freezesLeft > 0
              ? "1 streak freeze ready — one missed day won't break your streak."
              : "This month's freeze is used. A fresh start still counts."}
          </Text>
        </View>
        <ProgressBar value={plan.length ? doneCount / plan.length : 0} />
        <Text style={styles.progressText}>
          {allDone
            ? "Today's workout complete. See you tomorrow."
            : `${doneCount} of ${plan.length} exercises done today`}
        </Text>
      </Card>

      {state.reminderEnabled && !allDone && nowTime >= state.reminderTime ? (
        <Card style={styles.riskCard}>
          <Text style={styles.riskTitle}>Streak at risk</Text>
          <Text style={styles.freezeText}>
            Today&apos;s workout is still waiting — {state.prefs.minutes} minutes is enough to keep it alive.
          </Text>
        </Card>
      ) : null}

      <Text style={styles.sectionTitle}>Today&apos;s workout</Text>
      {plan.map((exercise) => (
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

      <LimeButton
        title={allDone ? "Done today — nice work" : "Finish today's workout"}
        disabled={!allDone}
        onPress={() => {}}
      />
      <Body>
        Any effort counts. Missed a day? Your progress stays — just show up today.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginBottom: 8 },
  input: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    color: COLORS.text,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  streakCard: { gap: 12 },
  streakRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  streakNumber: { color: COLORS.text, fontSize: 44, fontWeight: "800" },
  streakLabel: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  streakSub: { color: COLORS.secondary, fontSize: 13, marginTop: 2 },
  freezeRow: { flexDirection: "row", gap: 6, alignItems: "flex-start" },
  freezeText: { color: COLORS.secondary, fontSize: 13, lineHeight: 18, flex: 1 },
  progressText: { color: COLORS.secondary, fontSize: 13, fontWeight: "700" },
  sectionTitle: { color: COLORS.text, fontSize: 19, fontWeight: "800", marginTop: 4 },
  riskCard: { borderColor: COLORS.accent },
  riskTitle: { color: COLORS.accent, fontSize: 15, fontWeight: "800" },
});
