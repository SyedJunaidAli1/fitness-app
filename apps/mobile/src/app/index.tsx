import {
  ArrowUp,
  Check,
  Clock,
  Flame,
  Footprints,
  Mountain,
  PersonStanding,
  Play,
  Snowflake,
  Timer,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ExerciseCard } from "../components/ExerciseCard";
import {
  AppHeader,
  Body,
  Card,
  COLORS,
  Eyebrow,
  GhostButton,
  LimeButton,
  Pill,
  Screen,
  SectionHeader,
  StreakPill,
  Title,
} from "../components/ui";
import {
  createGuest,
  createUuid,
  fetchActivity,
  fetchLeaderboard,
  syncActivity,
} from "../lib/api";
import {
  DEMO_FRIENDS,
  EXERCISES,
  plannedExercises,
  type Exercise,
  type Level,
  type Prefs,
} from "../lib/fitness";
import {
  computeStreaks,
  dateKey,
  todayKey,
  toggleExercise,
  useStoredState,
} from "../lib/store";

const GOALS = ["Build a habit", "Get stronger", "Feel energetic", "Have fun with friends"];

const EXERCISE_ICONS: Record<string, LucideIcon> = {
  "push-up": ArrowUp,
  squat: PersonStanding,
  "glute-bridge": ArrowUp,
  "bird-dog": Wind,
  plank: Timer,
  lunges: Footprints,
  "mountain-climbers": Mountain,
  burpees: Zap,
};

const LEVEL_LABEL: Record<number, string> = {
  1: "Beginner flow",
  2: "Intermediate",
  3: "Advanced",
};

function initials(name: string): string {
  const clean = name.replace("(sample)", "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function HomeScreen() {
  const { state, update, loaded } = useStoredState();
  const [draft, setDraft] = useState<Prefs>({
    level: 1,
    minutes: 10,
    goal: GOALS[0],
  });
  const [usernameDraft, setUsernameDraft] = useState("");
  const [showPlan, setShowPlan] = useState(false);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [inviteSent, setInviteSent] = useState(false);
  const [squad, setSquad] = useState<{ moved: number; total: number; names: string[] }>({
    moved: DEMO_FRIENDS.filter((f) => f.currentStreak >= 3).length,
    total: DEMO_FRIENDS.length,
    names: DEMO_FRIENDS.slice(0, 3).map((f) => f.name),
  });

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

  // Squad strip: live leaderboard top 5 (demo fallback until server responds).
  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard(todayKey(), state.guestId).then((entries) => {
      if (cancelled || !entries || entries.length === 0) return;
      const top = entries.slice(0, 5);
      setSquad({
        moved: top.filter((e) => e.currentStreak >= 1).length,
        total: top.length,
        names: top.slice(0, 3).map((e) => e.username),
      });
    });
    return () => {
      cancelled = true;
    };
  }, [state.guestId]);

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
        <AppHeader />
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

  const prefs = state.prefs;
  const plan = plannedExercises(prefs);
  const doneToday = new Set(state.completions[todayKey()] ?? []);
  const doneCount = plan.filter((e) => doneToday.has(e.id)).length;
  const allDone = doneCount === plan.length;
  const streaks = computeStreaks(state.completedDays);
  const displayStreak = previewBroken ? 0 : streaks.current;
  const now = new Date();
  const nowTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const toggleAndSync = (exerciseId: string) => {
    const next = toggleExercise(state, exerciseId);
    update(next);
    if (state.guestId) {
      const done = next.completions[todayKey()]?.includes(exerciseId) ?? false;
      void syncActivity(state.guestId, todayKey(), exerciseId, done);
    }
  };

  // Monday-first week row for the streak card.
  const dayOfWeek = (now.getDay() + 6) % 7;
  const weekLabels = ["M", "T", "W", "T", "F", "S", "S"];
  const weekKeys = Array.from({ length: 7 }, (_, i) =>
    dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek + i)),
  );
  const completedSet = new Set(state.completedDays);

  const onInvite = async () => {
    const text = `Join my RepUp squad${state.username ? ` — I'm ${state.username}` : ""}! Open the app, onboard with a username, then add me from the Squad tab. Every rep moves you forward.`;
    try {
      const nav = (
        globalThis as unknown as {
          navigator?: {
            share?: (data: { text: string }) => Promise<void>;
            clipboard?: { writeText: (text: string) => Promise<void> };
          };
        }
      ).navigator;
      if (nav?.share) await nav.share({ text });
      else if (nav?.clipboard) await nav.clipboard.writeText(text);
      setInviteSent(true);
    } catch {
      setInviteSent(false);
    }
  };

  const quickRow = (exercise: Exercise) => {
    const Icon = EXERCISE_ICONS[exercise.id] ?? ArrowUp;
    const done = doneToday.has(exercise.id);
    return (
      <View key={exercise.id} style={[styles.quickCard, done && styles.quickCardDone]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => toggleAndSync(exercise.id)}
          style={styles.quickMain}
        >
          <View style={styles.quickIconBox}>
            <Icon size={20} color={COLORS.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.quickName}>{exercise.name}</Text>
            <Text style={styles.quickMeta}>
              {exercise.minutes} min • {LEVEL_LABEL[exercise.level]}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => Linking.openURL(exercise.url)}
          style={[styles.playCircle, done && styles.playCircleDone]}
        >
          {done ? (
            <Check size={15} color="#101800" />
          ) : (
            <Play size={14} color={COLORS.secondary} />
          )}
        </Pressable>
      </View>
    );
  };

  return (
    <Screen>
      <AppHeader right={<StreakPill days={displayStreak} />} />
      <Eyebrow>NO PRESSURE, JUST PROGRESS</Eyebrow>
      <Title>One small step today</Title>

      <Card style={styles.streakCard}>
        <View style={styles.streakTopRow}>
          <View>
            <Text style={styles.currentLabel}>Current Streak</Text>
            <Text style={styles.streakNumber}>
              {displayStreak}{" "}
              <Text style={styles.streakDaysWord}>days</Text>
            </Text>
            <Text style={styles.streakSub}>
              {prefs.minutes} minutes is enough to keep it alive.
            </Text>
          </View>
          <View style={styles.flameBox}>
            <Flame size={26} color={COLORS.accent} />
          </View>
        </View>

        <View style={styles.weekRow}>
          {weekKeys.map((key, i) => {
            const isToday = key === todayKey();
            const isDone = !previewBroken && completedSet.has(key);
            const isFuture = key > todayKey();
            return (
              <View key={key} style={styles.weekCell}>
                <Text style={styles.weekLabel}>{weekLabels[i]}</Text>
                {isDone ? (
                  <View style={styles.weekDone}>
                    <Check size={16} color="#101800" strokeWidth={3} />
                  </View>
                ) : isToday && !isFuture ? (
                  <View style={styles.weekToday}>
                    <Clock size={15} color={COLORS.accent} />
                  </View>
                ) : (
                  <View style={styles.weekFuture}>
                    <View style={styles.weekDot} />
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <LimeButton
          title={
            allDone
              ? "Done today — nice work"
              : showPlan
                ? "Flow in progress — tap exercises below"
                : `Start ${prefs.minutes}-Min Flow`
          }
          disabled={allDone}
          onPress={() => setShowPlan(true)}
        />
        <GhostButton
          title={previewBroken ? "Restore streak preview" : "Not today (Preview broken streak)"}
          onPress={() => setPreviewBroken((v) => !v)}
        />
        <View style={styles.freezeRow}>
          <Snowflake size={13} color={COLORS.secondary} />
          <Text style={styles.freezeText}>
            {streaks.freezesLeft > 0
              ? `1 freeze ready · Longest ${streaks.longest} · Total ${state.completedDays.length} days`
              : `Freeze used this month · Longest ${streaks.longest} · Total ${state.completedDays.length} days — a fresh start still counts.`}
          </Text>
        </View>
      </Card>

      <Card style={styles.squadCard}>
        <View style={styles.avatars}>
          {squad.names.map((name, i) => (
            <View
              key={`${name}-${i}`}
              style={[
                styles.avatar,
                i === 0 ? styles.avatarFirst : styles.avatarRest,
                i > 0 && { marginLeft: -12 },
              ]}
            >
              <Text style={[styles.avatarText, i === 0 && styles.avatarTextFirst]}>
                {initials(name)}
              </Text>
            </View>
          ))}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.squadTitle}>Squad active</Text>
          <Text style={styles.squadSub}>
            {squad.moved} of {squad.total} moved today
          </Text>
        </View>
        <Pressable accessibilityRole="button" onPress={onInvite} style={styles.invitePill}>
          <Text style={styles.inviteText}>{inviteSent ? "Sent" : "Invite"}</Text>
        </Pressable>
      </Card>

      {state.reminderEnabled && !allDone && nowTime >= state.reminderTime ? (
        <Card style={styles.riskCard}>
          <Text style={styles.riskTitle}>Streak at risk</Text>
          <Text style={styles.freezeText}>
            Today&apos;s workout is still waiting — {prefs.minutes} minutes is enough to keep it alive.
          </Text>
        </Card>
      ) : null}

      {showPlan || allDone ? (
        <>
          <SectionHeader
            title="Today's workout"
            right={`${doneCount} of ${plan.length} done`}
          />
          {plan.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              done={doneToday.has(exercise.id)}
              onToggle={() => toggleAndSync(exercise.id)}
            />
          ))}
        </>
      ) : null}

      <SectionHeader title="Quick Exercises" right="Tap any to log" />
      {EXERCISES.map(quickRow)}

      <Body>
        Tap a row to log it done; the circle opens a live tutorial. Missed a
        day? Your progress stays — just show up today.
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
  streakCard: { gap: 14 },
  streakTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  currentLabel: { color: COLORS.secondary, fontSize: 13, fontWeight: "600" },
  streakNumber: { color: COLORS.text, fontSize: 40, fontWeight: "800", marginTop: 4 },
  streakDaysWord: { color: COLORS.secondary, fontSize: 20, fontWeight: "600" },
  streakSub: { color: COLORS.secondary, fontSize: 14, marginTop: 2 },
  flameBox: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: "#131a12",
    borderColor: COLORS.border,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  weekRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 2 },
  weekCell: { alignItems: "center", gap: 7 },
  weekLabel: { color: COLORS.secondary, fontSize: 12, fontWeight: "600" },
  weekDone: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  weekToday: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderColor: COLORS.accent,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  weekFuture: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1a201b",
    alignItems: "center",
    justifyContent: "center",
  },
  weekDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.secondary },
  freezeRow: { flexDirection: "row", gap: 6, alignItems: "flex-start" },
  freezeText: { color: COLORS.secondary, fontSize: 12, lineHeight: 17, flex: 1 },
  squadCard: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatars: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.bg,
  },
  avatarFirst: { backgroundColor: COLORS.accent },
  avatarRest: { backgroundColor: "#151a14" },
  avatarText: { color: COLORS.text, fontSize: 12, fontWeight: "800" },
  avatarTextFirst: { color: "#101800" },
  squadTitle: { color: COLORS.text, fontSize: 16, fontWeight: "800" },
  squadSub: { color: COLORS.secondary, fontSize: 13, marginTop: 2 },
  invitePill: {
    backgroundColor: COLORS.accent,
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 18,
  },
  inviteText: { color: "#101800", fontSize: 13, fontWeight: "800" },
  riskCard: { borderColor: COLORS.accent },
  riskTitle: { color: COLORS.accent, fontSize: 15, fontWeight: "800" },
  quickCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
  },
  quickCardDone: { borderColor: COLORS.accent },
  quickMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  quickIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#12160f",
    borderColor: COLORS.border,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  quickName: { color: COLORS.text, fontSize: 16, fontWeight: "800" },
  quickMeta: { color: COLORS.secondary, fontSize: 13, marginTop: 2 },
  playCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#12160f",
    borderColor: COLORS.border,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  playCircleDone: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
});
