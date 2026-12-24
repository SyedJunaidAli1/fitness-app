import { Gauge, Gift, Lock } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { Body, Card, COLORS, Eyebrow, ProgressBar, Screen, Title } from "../components/ui";
import { REWARDS } from "../lib/fitness";
import { levelInfo, totalPoints, useStoredState } from "../lib/store";

export default function RewardsScreen() {
  const { state } = useStoredState();
  const points = totalPoints(state);
  const next = REWARDS.find((r) => points < r.points);
  const level = levelInfo(points);

  return (
    <Screen>
      <Eyebrow>REWARDS</Eyebrow>
      <Title>Points for showing up</Title>
      <Body>Every finished exercise earns 10 points. Every completed day earns 25 more.</Body>

      <Card style={styles.heroCard}>
        <Gift size={26} color={COLORS.accent} />
        <View>
          <Text style={styles.pointsNumber}>{points}</Text>
          <Text style={styles.pointsLabel}>points</Text>
        </View>
      </Card>

      <Card style={styles.heroCard}>
        <Gauge size={26} color={COLORS.accent} />
        <View style={{ flex: 1 }}>
          <Text style={styles.nextTitle}>Level {level.level}</Text>
          <ProgressBar value={level.progress} />
          <Text style={styles.nextSub}>{level.pointsToNext} points to level {level.level + 1}</Text>
        </View>
      </Card>

      {next ? (
        <Card>
          <Text style={styles.nextTitle}>Next up: {next.title}</Text>
          <ProgressBar value={points / next.points} />
          <Text style={styles.nextSub}>
            {next.points - points} more points to unlock ({next.points} total)
          </Text>
        </Card>
      ) : (
        <Card>
          <Text style={styles.nextTitle}>Every reward unlocked — nice.</Text>
        </Card>
      )}

      {REWARDS.map((reward) => {
        const unlocked = points >= reward.points;
        return (
          <Card key={reward.id} style={unlocked ? styles.unlockedCard : styles.lockedCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.rewardName}>{reward.title}</Text>
              {unlocked ? (
                <Text style={styles.unlockedText}>Unlocked</Text>
              ) : (
                <View style={styles.lockRow}>
                  <Lock size={13} color={COLORS.secondary} />
                  <Text style={styles.lockedText}>{reward.points} pts</Text>
                </View>
              )}
            </View>
            <Text style={styles.rewardDesc}>{reward.description}</Text>
          </Card>
        );
      })}

      <Body>
        Prototype rewards are unlockable demos — no real coupon codes are issued
        yet. Partner coupons (e.g. shopping, music, food) come after the guest
        backend exists, with codes delivered server-side.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: { flexDirection: "row", alignItems: "center", gap: 14 },
  pointsNumber: { color: COLORS.text, fontSize: 36, fontWeight: "800" },
  pointsLabel: { color: COLORS.secondary, fontSize: 13, fontWeight: "700" },
  nextTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  nextSub: { color: COLORS.secondary, fontSize: 13 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rewardName: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  rewardDesc: { color: COLORS.secondary, fontSize: 13, marginTop: 2 },
  unlockedText: { color: COLORS.accent, fontSize: 12, fontWeight: "800" },
  lockedText: { color: COLORS.secondary, fontSize: 12, fontWeight: "700" },
  lockRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  lockedCard: { opacity: 0.6 },
  unlockedCard: { borderColor: COLORS.accent },
});
