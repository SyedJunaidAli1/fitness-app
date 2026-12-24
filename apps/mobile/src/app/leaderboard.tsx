import type { LeaderboardEntry } from "@fitness/shared";
import { Crown, Medal } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Body, Card, COLORS, Eyebrow, Screen, Title } from "../components/ui";
import { fetchLeaderboard } from "../lib/api";
import { BADGES, DEMO_FRIENDS } from "../lib/fitness";
import { computeStreaks, todayKey, useStoredState } from "../lib/store";

interface Row {
  name: string;
  streak: number;
  total: number;
  you: boolean;
}

export default function LeaderboardScreen() {
  const { state } = useStoredState();
  const streaks = computeStreaks(state.completedDays);
  const [live, setLive] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard(todayKey()).then((entries) => {
      if (!cancelled) setLive(entries);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const usingLive = live != null && live.length > 0;
  const rows: Row[] = usingLive
    ? [
        ...live.map((e) => ({
          name: e.username,
          streak: e.currentStreak,
          total: e.totalDays,
          you: state.username != null && e.username === state.username,
        })),
        ...(state.username && !live.some((e) => e.username === state.username)
          ? [
              {
                name: state.username,
                streak: streaks.current,
                total: state.completedDays.length,
                you: true,
              },
            ]
          : []),
      ].sort((a, b) => b.streak - a.streak || b.total - a.total)
    : [
        ...DEMO_FRIENDS.map((f) => ({
          name: f.name,
          streak: f.currentStreak,
          total: f.totalDays,
          you: false,
        })),
        { name: "You", streak: streaks.current, total: state.completedDays.length, you: true },
      ].sort((a, b) => b.streak - a.streak || b.total - a.total);

  const yourRank = rows.findIndex((r) => r.you) + 1;
  const earnedBadges = BADGES.filter((b) => streaks.longest >= b.thresholdDays);

  return (
    <Screen>
      <Eyebrow>FRIENDS LEADERBOARD</Eyebrow>
      <Title>Better together</Title>
      <Body>
        {usingLive
          ? "Live from the server — ranked by current streak as guests finish workouts."
          : "Ranked by current streak. Showing sample demo friends until the server leaderboard has players."}
      </Body>

      <Card style={styles.heroCard}>
        <Text style={styles.heroNumber}>#{yourRank}</Text>
        <View>
          <Text style={styles.heroTitle}>You</Text>
          <Text style={styles.heroSub}>
            {streaks.current}-day streak · {state.completedDays.length} total days
          </Text>
        </View>
      </Card>

      {rows.map((row, i) => (
        <Card key={row.name} style={[styles.rowCard, row.you && styles.youCard]}>
          <Text style={styles.rank}>{i + 1}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowName}>{row.name}</Text>
            <Text style={styles.rowSub}>{row.total} total days</Text>
          </View>
          {i === 0 && <Crown size={18} color={COLORS.accent} />}
          {i > 0 && i < 3 && <Medal size={18} color={COLORS.secondary} />}
          <Text style={styles.streakText}>{row.streak} days</Text>
        </Card>
      ))}

      <Text style={styles.badgeTitle}>Your badges</Text>
      <Body>
        {i0BadgeText(streaks.longest)}
      </Body>
      {BADGES.map((badge) => {
        const earned = earnedBadges.some((b) => b.id === badge.id);
        return (
          <Card key={badge.id} style={!earned ? styles.lockedCard : styles.earnedCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.badgeName}>{badge.title}</Text>
              <Text style={earned ? styles.earnedText : styles.lockedText}>
                {earned ? "Earned" : `${badge.thresholdDays}-day streak`}
              </Text>
            </View>
            <Text style={styles.rowSub}>{badge.description}</Text>
          </Card>
        );
      })}
    </Screen>
  );
}

function i0BadgeText(longest: number): string {
  return longest === 0
    ? "Complete your first workout to earn First Step."
    : `Longest streak so far: ${longest} day${longest === 1 ? "" : "s"}.`;
}

const styles = StyleSheet.create({
  heroCard: { flexDirection: "row", alignItems: "center", gap: 14 },
  heroNumber: { color: COLORS.accent, fontSize: 36, fontWeight: "800" },
  heroTitle: { color: COLORS.text, fontSize: 17, fontWeight: "800" },
  heroSub: { color: COLORS.secondary, fontSize: 13, marginTop: 2 },
  rowCard: { flexDirection: "row", alignItems: "center", gap: 12 },
  youCard: { borderColor: COLORS.accent },
  rank: { color: COLORS.secondary, fontSize: 16, fontWeight: "800", width: 22 },
  rowName: { color: COLORS.text, fontSize: 15, fontWeight: "700" },
  rowSub: { color: COLORS.secondary, fontSize: 12, marginTop: 2 },
  streakText: { color: COLORS.accent, fontSize: 15, fontWeight: "800" },
  badgeTitle: { color: COLORS.text, fontSize: 19, fontWeight: "800", marginTop: 6 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badgeName: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  earnedText: { color: COLORS.accent, fontSize: 12, fontWeight: "800" },
  lockedText: { color: COLORS.secondary, fontSize: 12, fontWeight: "700" },
  lockedCard: { opacity: 0.55 },
  earnedCard: { borderColor: COLORS.accent },
});
