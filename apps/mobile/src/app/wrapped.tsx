import { Share2 } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Body,
  Card,
  COLORS,
  Eyebrow,
  GhostButton,
  LimeButton,
  Screen,
  Title,
} from "../components/ui";
import { exerciseById } from "../lib/fitness";
import {
  computeStreaks,
  dateKey,
  seedDemoActivity,
  todayKey,
  useStoredState,
} from "../lib/store";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function WrappedScreen() {
  const { state, update } = useStoredState();
  const [shared, setShared] = useState(false);

  const now = new Date();
  const monthPrefix = todayKey().slice(0, 7);
  const completedSet = new Set(state.completedDays);
  const monthDays = state.completedDays.filter((d) => d.startsWith(monthPrefix)).length;

  const minutesThisMonth = Object.entries(state.completions)
    .filter(([day]) => day.startsWith(monthPrefix))
    .reduce(
      (sum, [, ids]) =>
        sum + ids.reduce((s, id) => s + (exerciseById.get(id)?.minutes ?? 0), 0),
      0,
    );

  const streaks = computeStreaks(state.completedDays);

  const weekdayCounts = new Array(7).fill(0) as number[];
  for (const day of state.completedDays) {
    const [y, m, d] = day.split("-").map(Number);
    weekdayCounts[new Date(y, m - 1, d).getDay()] += 1;
  }
  const bestWeekday =
    state.completedDays.length > 0
      ? WEEKDAYS[weekdayCounts.indexOf(Math.max(...weekdayCounts))]
      : "—";

  const calendarCells: { key: string; day: number; done: boolean; isToday: boolean }[] = [];
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  for (let i = 1; i <= daysInMonth; i++) {
    const key = dateKey(new Date(now.getFullYear(), now.getMonth(), i));
    calendarCells.push({
      key,
      day: i,
      done: completedSet.has(key),
      isToday: key === todayKey(),
    });
  }
  void firstOfMonth;

  const shareText = `My ${MONTHS[now.getMonth()]} wrapped: ${monthDays} workout days, ${minutesThisMonth} active minutes, longest streak ${streaks.longest} day${streaks.longest === 1 ? "" : "s"} on Fitness App. Every rep moves you forward.`;

  const onShare = async () => {
    try {
      const nav = (
        globalThis as unknown as {
          navigator?: {
            share?: (data: { text: string }) => Promise<void>;
            clipboard?: { writeText: (text: string) => Promise<void> };
          };
        }
      ).navigator;
      if (nav?.share) {
        await nav.share({ text: shareText });
      } else if (nav?.clipboard) {
        await nav.clipboard.writeText(shareText);
      }
      setShared(true);
    } catch {
      setShared(false);
    }
  };

  return (
    <Screen>
      <Eyebrow>MONTHLY WRAPPED</Eyebrow>
      <Title>{MONTHS[now.getMonth()]}, wrapped</Title>
      <Body>Small steps, added up. This is your month at a glance.</Body>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{monthDays}</Text>
          <Text style={styles.statLabel}>workout days</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{minutesThisMonth}</Text>
          <Text style={styles.statLabel}>active minutes</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{streaks.longest}</Text>
          <Text style={styles.statLabel}>longest streak</Text>
        </Card>
      </View>

      <Card>
        <Text style={styles.sectionTitle}>
          {MONTHS[now.getMonth()]} calendar · best day: {bestWeekday}
        </Text>
        <View style={styles.calendar}>
          {calendarCells.map((cell) => (
            <View
              key={cell.key}
              style={[
                styles.cell,
                cell.done && styles.cellDone,
                cell.isToday && styles.cellToday,
              ]}
            >
              <Text style={[styles.cellText, cell.done && styles.cellTextDone]}>
                {cell.day}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <View style={styles.storyCard}>
        <Text style={styles.storyEyebrow}>FITNESS APP · {MONTHS[now.getMonth()].toUpperCase()}</Text>
        <Text style={styles.storyBig}>{streaks.current}-day streak</Text>
        <Text style={styles.storyLine}>{monthDays} workout days this month</Text>
        <Text style={styles.storyLine}>{minutesThisMonth} minutes moved</Text>
        <Text style={styles.storyLine}>Best day: {bestWeekday}s</Text>
        <Text style={styles.storyFoot}>Every rep moves you forward.</Text>
      </View>

      <LimeButton title={shared ? "Shared — nice" : "Share my wrapped"} onPress={onShare} />
      <View style={styles.shareHint}>
        <Share2 size={14} color={COLORS.secondary} />
        <Text style={styles.shareHintText}>
          Uses your device share sheet, or copies the text on web.
        </Text>
      </View>

      {state.prefs && !state.demoSeeded ? (
        <GhostButton
          title="Load sample activity (demo)"
          onPress={() => update(seedDemoActivity(state))}
        />
      ) : null}
      {state.demoSeeded ? (
        <Body>Sample activity loaded — those lime squares are demo data.</Body>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center" },
  statNumber: { color: COLORS.text, fontSize: 26, fontWeight: "800" },
  statLabel: { color: COLORS.secondary, fontSize: 11, fontWeight: "700", marginTop: 2, textAlign: "center" },
  sectionTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginBottom: 10 },
  calendar: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  cell: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "rgba(255,255,255,0.03)",
    alignItems: "center",
    justifyContent: "center",
  },
  cellDone: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  cellToday: { borderColor: COLORS.accent, borderWidth: 2 },
  cellText: { color: COLORS.secondary, fontSize: 12, fontWeight: "700" },
  cellTextDone: { color: "#101800" },
  storyCard: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 300,
    aspectRatio: 9 / 13,
    backgroundColor: COLORS.cardAlt,
    borderColor: COLORS.accent,
    borderWidth: 1,
    borderRadius: 24,
    padding: 22,
    justifyContent: "center",
    gap: 8,
  },
  storyEyebrow: { color: COLORS.accent, fontSize: 11, fontWeight: "800", letterSpacing: 2 },
  storyBig: { color: COLORS.text, fontSize: 32, fontWeight: "800", lineHeight: 38 },
  storyLine: { color: COLORS.secondary, fontSize: 15 },
  storyFoot: { color: COLORS.text, fontSize: 13, fontWeight: "700", marginTop: 12 },
  shareHint: { flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" },
  shareHintText: { color: COLORS.secondary, fontSize: 12 },
});
