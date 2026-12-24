import type { ChallengeEntry, FriendsResponse, LeaderboardEntry } from "@fitness/shared";
import { Crown, Medal, Swords, UserPlus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import {
  Body,
  Card,
  COLORS,
  Eyebrow,
  GhostButton,
  LimeButton,
  Pill,
  ProgressBar,
  Screen,
  Title,
} from "../components/ui";
import {
  createChallenge,
  fetchChallenges,
  fetchFriends,
  fetchLeaderboard,
  respondChallenge,
  respondFriendRequest,
  sendFriendRequest,
} from "../lib/api";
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
  const [friends, setFriends] = useState<FriendsResponse | null>(null);
  const [challenges, setChallenges] = useState<ChallengeEntry[] | null>(null);
  const [friendName, setFriendName] = useState("");
  const [opponentName, setOpponentName] = useState("");
  const [targetDays, setTargetDays] = useState<3 | 7 | 14>(7);
  const [message, setMessage] = useState("");

  const guestId = state.guestId;

  const loadBoard = () => {
    fetchLeaderboard(todayKey(), guestId).then(setLive);
  };
  const loadSocial = () => {
    if (!guestId) return;
    fetchFriends(guestId).then(setFriends);
    fetchChallenges(guestId).then(setChallenges);
  };

  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard(todayKey(), guestId).then((entries) => {
      if (!cancelled) setLive(entries);
    });
    if (guestId) {
      fetchFriends(guestId).then((data) => {
        if (!cancelled) setFriends(data);
      });
      fetchChallenges(guestId).then((data) => {
        if (!cancelled) setChallenges(data);
      });
    }
    return () => {
      cancelled = true;
    };
    // Runs when the guest identity becomes available/changes.
  }, [guestId]);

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

  const onSendFriend = async () => {
    if (!guestId || friendName.trim().length < 2) return;
    const data = await sendFriendRequest(guestId, friendName.trim());
    setMessage(
      data
        ? `Friend request sent to ${friendName.trim()}.`
        : "Could not send — check the username and that the API is running.",
    );
    if (data) {
      setFriends(data);
      setFriendName("");
    }
  };

  const onRespondFriend = async (requestId: string, accept: boolean) => {
    if (!guestId) return;
    const data = await respondFriendRequest(guestId, requestId, accept);
    if (data) setFriends(data);
    loadBoard();
  };

  const onCreateChallenge = async () => {
    if (!guestId || opponentName.trim().length < 2) return;
    const data = await createChallenge({
      guestId,
      opponentUsername: opponentName.trim(),
      targetDays,
      startDate: todayKey(),
    });
    setMessage(
      data
        ? `Challenge sent to ${opponentName.trim()}.`
        : "Could not create challenge — check the username and API.",
    );
    if (data) {
      setChallenges(data);
      setOpponentName("");
    }
  };

  const onRespondChallenge = async (challengeId: string, accept: boolean) => {
    if (!guestId) return;
    const data = await respondChallenge({
      guestId,
      challengeId,
      accept,
      startDate: todayKey(),
    });
    if (data) setChallenges(data);
  };

  return (
    <Screen>
      <Eyebrow>FRIENDS LEADERBOARD</Eyebrow>
      <Title>Better together</Title>
      <Body>
        {usingLive
          ? "Live from the server — ranked by current streak. Once you have friends, this shows only you and them."
          : "Ranked by current streak. Showing sample demo friends until the server leaderboard has players."}
      </Body>

      <Card style={styles.heroCard}>
        <Text style={styles.heroNumber}>#{yourRank}</Text>
        <View>
          <Text style={styles.heroTitle}>{state.username ?? "You"}</Text>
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

      <Text style={styles.sectionTitle}>Friends</Text>
      {!guestId ? (
        <Body>Finish onboarding with a username to add friends and sync your streak.</Body>
      ) : (
        <>
          <Card>
            <View style={styles.inlineRow}>
              <UserPlus size={16} color={COLORS.accent} />
              <Text style={styles.cardTitle}>Add by username</Text>
            </View>
            <TextInput
              value={friendName}
              onChangeText={setFriendName}
              placeholder="Friend's username"
              placeholderTextColor={COLORS.secondary}
              autoCapitalize="none"
              maxLength={24}
              style={styles.input}
            />
            <LimeButton title="Send friend request" onPress={onSendFriend} />
          </Card>

          {friends && friends.incoming.length > 0 ? (
            <Card>
              <Text style={styles.cardTitle}>Incoming requests</Text>
              {friends.incoming.map((req) => (
                <View key={req.id} style={styles.requestRow}>
                  <Text style={styles.rowName}>{req.username}</Text>
                  <View style={styles.requestActions}>
                    <Pill title="Accept" selected onPress={() => onRespondFriend(req.id, true)} />
                    <Pill title="Decline" onPress={() => onRespondFriend(req.id, false)} />
                  </View>
                </View>
              ))}
            </Card>
          ) : null}

          <Card>
            <Text style={styles.cardTitle}>Your friends</Text>
            {friends && friends.friends.length > 0 ? (
              <View style={styles.chips}>
                {friends.friends.map((name) => (
                  <Pill key={name} title={name} selected={false} />
                ))}
              </View>
            ) : (
              <Body>No friends yet — send a request above. They need a guest account first (onboarding with a username).</Body>
            )}
            {friends && friends.outgoing.length > 0 ? (
              <Body>Waiting on: {friends.outgoing.join(", ")}</Body>
            ) : null}
          </Card>
        </>
      )}

      <Text style={styles.sectionTitle}>Challenges</Text>
      {!guestId ? (
        <Body>Create a guest profile in onboarding to duel a friend.</Body>
      ) : (
        <>
          <Card>
            <View style={styles.inlineRow}>
              <Swords size={16} color={COLORS.accent} />
              <Text style={styles.cardTitle}>Start a consistency duel</Text>
            </View>
            <TextInput
              value={opponentName}
              onChangeText={setOpponentName}
              placeholder="Opponent username"
              placeholderTextColor={COLORS.secondary}
              autoCapitalize="none"
              maxLength={24}
              style={styles.input}
            />
            <View style={styles.chips}>
              {([3, 7, 14] as const).map((days) => (
                <Pill
                  key={days}
                  title={`${days} days`}
                  selected={targetDays === days}
                  onPress={() => setTargetDays(days)}
                />
              ))}
            </View>
            <Body>First to complete {targetDays} workout days wins. Progress is counted on the server.</Body>
            <LimeButton title="Send challenge" onPress={onCreateChallenge} />
          </Card>

          {challenges && challenges.length > 0 ? (
            challenges.map((challenge) => {
              const incoming =
                challenge.status === "pending" && challenge.opponent === state.username;
              return (
                <Card key={challenge.id}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{challenge.title}</Text>
                    <Text style={styles.statusText}>
                      {challenge.status === "active"
                        ? challenge.challengerDays >= challenge.targetDays &&
                          challenge.opponentDays >= challenge.targetDays
                          ? "Finished — tie"
                          : challenge.challengerDays >= challenge.targetDays
                            ? `${challenge.challenger} won`
                            : challenge.opponentDays >= challenge.targetDays
                              ? `${challenge.opponent} won`
                              : "Active"
                        : challenge.status}
                    </Text>
                  </View>
                  <Text style={styles.rowSub}>
                    {challenge.challenger} · {challenge.challengerDays}/{challenge.targetDays} days
                  </Text>
                  <ProgressBar value={challenge.challengerDays / challenge.targetDays} />
                  <Text style={styles.rowSub}>
                    {challenge.opponent} · {challenge.opponentDays}/{challenge.targetDays} days
                  </Text>
                  <ProgressBar value={challenge.opponentDays / challenge.targetDays} />
                  {incoming ? (
                    <View style={styles.requestActions}>
                      <Pill title="Accept" selected onPress={() => onRespondChallenge(challenge.id, true)} />
                      <Pill title="Decline" onPress={() => onRespondChallenge(challenge.id, false)} />
                    </View>
                  ) : null}
                </Card>
              );
            })
          ) : (
            <Body>No challenges yet — send one above.</Body>
          )}
        </>
      )}

      {message ? <Body>{message}</Body> : null}
      <GhostButton title="Refresh leaderboard & friends" onPress={() => { loadBoard(); loadSocial(); }} />

      <Text style={styles.sectionTitle}>Your badges</Text>
      <Body>
        {streaks.longest === 0
          ? "Complete your first workout to earn First Step."
          : `Longest streak so far: ${streaks.longest} day${streaks.longest === 1 ? "" : "s"}.`}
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
  sectionTitle: { color: COLORS.text, fontSize: 19, fontWeight: "800", marginTop: 6 },
  cardTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  badgeName: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  earnedText: { color: COLORS.accent, fontSize: 12, fontWeight: "800" },
  lockedText: { color: COLORS.secondary, fontSize: 12, fontWeight: "700" },
  lockedCard: { opacity: 0.55 },
  earnedCard: { borderColor: COLORS.accent },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statusText: { color: COLORS.accent, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  inlineRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  input: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    color: COLORS.text,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  requestRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  requestActions: { flexDirection: "row", gap: 8 },
});
