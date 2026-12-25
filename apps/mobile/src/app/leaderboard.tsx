import type { ChallengeEntry, FriendsResponse, LeaderboardEntry } from "@fitness/shared";
import {
  Crown,
  Medal,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
  UserPlus,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from "react-native";
import {
  AppHeader,
  Body,
  Card,
  COLORS,
  Eyebrow,
  FONT_FAMILY,
  GhostButton,
  LimeButton,
  Pill,
  ProgressBar,
  Screen,
  SectionHeader,
  StreakPill,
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
import { DEMO_FRIENDS } from "../lib/fitness";
import { computeStreaks, todayKey, useStoredState } from "../lib/store";

interface Row {
  name: string;
  streak: number;
  total: number;
  you: boolean;
}

interface Tier {
  label: string;
  Icon: LucideIcon;
  color: string;
}

const TIERS: { days: number; label: string; Icon: LucideIcon }[] = [
  { days: 7, label: "Starter", Icon: Zap },
  { days: 14, label: "Spark", Icon: Sparkles },
  { days: 30, label: "Iron", Icon: Crown },
  { days: 100, label: "Legend", Icon: Trophy },
];

const COMEBACK_COLOR = "#E8B93C";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function tierFor(streak: number, total: number): Tier {
  if (streak >= 100) return { label: "Legend 100d", Icon: Trophy, color: COLORS.accent };
  if (streak >= 30) return { label: "Iron 30d", Icon: Crown, color: COLORS.accent };
  if (streak >= 14) return { label: "Spark 14d", Icon: Sparkles, color: COLORS.accent };
  if (streak >= 7) return { label: "Starter 7d", Icon: Zap, color: COLORS.accent };
  if (total >= 10) return { label: "Comeback", Icon: RotateCcw, color: COMEBACK_COLOR };
  return { label: "Starter 7d", Icon: Zap, color: COLORS.secondary };
}

function nextTier(streak: number): { daysLeft: number; label: string } | null {
  const next = TIERS.find((t) => streak < t.days);
  return next ? { daysLeft: next.days - streak, label: next.label } : null;
}

function initials(name: string): string {
  const clean = name.replace("(sample)", "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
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
  const [showTiers, setShowTiers] = useState(false);
  const [cheered, setCheered] = useState<Set<string>>(new Set());
  const [inviteSent, setInviteSent] = useState(false);
  const [rankDelta, setRankDelta] = useState<number | null>(null);
  const prevRankRef = useRef<number | null>(null);
  const youScale = useRef(new Animated.Value(1)).current;
  const rankBadgeAnim = useRef(new Animated.Value(0)).current;
  const cheerScales = useRef<Record<string, Animated.Value>>({}).current;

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

  useEffect(() => {
    const prev = prevRankRef.current;
    prevRankRef.current = yourRank;
    if (prev === null || prev === yourRank) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (yourRank < prev) {
      const gained = prev - yourRank;
      setRankDelta(gained);
      youScale.setValue(0.96);
      rankBadgeAnim.setValue(0);
      Animated.parallel([
        Animated.spring(youScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 14,
          bounciness: 12,
        }),
        Animated.timing(rankBadgeAnim, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
      const timer = setTimeout(() => {
        Animated.timing(rankBadgeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }).start(() => setRankDelta(null));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [yourRank, youScale, rankBadgeAnim]);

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

  const toggleCheer = (name: string) => {
    if (!cheerScales[name]) cheerScales[name] = new Animated.Value(1);
    const scale = cheerScales[name];
    scale.setValue(0.86);
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 12,
    }).start();

    setCheered((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const onInviteSquad = async () => {
    const text = `Join my RepUp squad${state.username ? ` — I'm ${state.username}` : ""}! Open the app, onboard with a username, then add me from the Squad tab.`;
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

  return (
    <Screen>
      <AppHeader right={<StreakPill days={streaks.current} />} />
      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          <Eyebrow>BETTER TOGETHER</Eyebrow>
          <Title>Squad Leaderboard</Title>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setShowTiers((v) => !v);
          }}
          style={styles.tiersPill}
        >
          <Medal size={15} color={COLORS.accent} />
          <Text style={styles.tiersPillText}>Badge{"\n"}Tiers</Text>
        </Pressable>
      </View>
      <Body>
        {usingLive
          ? "Live from the server — ranked by current streak. Once you have friends, this shows only you and them."
          : "Ranked by current streak. Showing sample demo friends until the server leaderboard has players."}
      </Body>

      {showTiers ? (
        <Card>
          <Text style={styles.cardTitle}>Badge tiers</Text>
          {TIERS.map((tier) => (
            <View key={tier.label} style={styles.tierRow}>
              <tier.Icon size={15} color={COLORS.accent} />
              <Text style={styles.rowName}>{tier.label}</Text>
              <Text style={styles.tierRule}>{tier.days}-day streak</Text>
            </View>
          ))}
          <View style={styles.tierRow}>
            <RotateCcw size={15} color={COMEBACK_COLOR} />
            <Text style={styles.rowName}>Comeback</Text>
            <Text style={styles.tierRule}>10 total workout days after a break</Text>
          </View>
          <Body>Reach a milestone to earn its tier on your squad row.</Body>
        </Card>
      ) : null}

      {rows.map((row, i) => {
        const tier = tierFor(row.streak, row.total);
        const TierIcon = tier.Icon;
        const next = row.you ? nextTier(row.streak) : null;
        const highlightAvatar = i === 0 || row.you;
        const isNudge = !row.you && row.streak <= 1;
        const acted = cheered.has(row.name);
        if (!cheerScales[row.name]) cheerScales[row.name] = new Animated.Value(1);
        return (
          <Animated.View
            key={row.you ? "you-row" : row.name}
            style={row.you ? { transform: [{ scale: youScale }] } : undefined}
          >
            <Card style={[styles.squadRow, (i === 0 || row.you) && styles.youCard]}>
              <Text
                style={[
                  styles.rank,
                  (i === 0 || row.you) && styles.rankAccent,
                ]}
              >
                {i + 1}
              </Text>
              <View style={[styles.avatar, highlightAvatar && styles.avatarAccent]}>
                <Text style={[styles.avatarText, highlightAvatar && styles.avatarTextAccent]}>
                  {initials(row.name)}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.rowName} numberOfLines={1}>
                    {row.you ? (state.username ?? "You") : row.name.replace(" (sample)", "")}
                  </Text>
                  {row.streak > 0 ? <View style={styles.activeDot} /> : null}
                  {row.you && rankDelta ? (
                    <Animated.View style={[styles.rankUpPill, { opacity: rankBadgeAnim }]}>
                      <Text style={styles.rankUpText}>↑ {rankDelta}</Text>
                    </Animated.View>
                  ) : null}
                </View>
                <View style={styles.tierPill}>
                  <TierIcon size={11} color={tier.color} />
                  <Text style={[styles.tierPillText, { color: tier.color }]}>{tier.label}</Text>
                </View>
              </View>
              <View style={styles.streakCol}>
                <Text style={[styles.streakBig, row.you && styles.streakBigYou]}>
                  {row.streak}d
                </Text>
                {next ? (
                  <Text style={styles.nextTierText}>
                    {next.daysLeft}d to {next.label}
                  </Text>
                ) : null}
              </View>
              {!row.you ? (
                <Animated.View style={{ transform: [{ scale: cheerScales[row.name] }] }}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => toggleCheer(row.name)}
                    style={[
                      styles.actionPill,
                      (i === 0 || acted || isNudge) && styles.actionPillAccent,
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionPillText,
                        (i === 0 || acted || isNudge) && styles.actionPillTextAccent,
                      ]}
                    >
                      {acted ? (isNudge ? "Nudged" : "Cheered") : isNudge ? "Nudge" : "Cheer"}
                    </Text>
                  </Pressable>
                </Animated.View>
              ) : null}
            </Card>
          </Animated.View>
        );
      })}

      <Pressable accessibilityRole="button" onPress={onInviteSquad} style={styles.inviteButton}>
        <UserPlus size={18} color="#101800" />
        <Text style={styles.inviteButtonText}>
          {inviteSent ? "Invite copied — share it" : "Invite Friend to Squad"}
        </Text>
      </Pressable>
      <Body>Your rank right now: #{yourRank}.</Body>

      <SectionHeader title="Friends" />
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
                  <View key={name} style={styles.friendChip}>
                    <Text style={styles.friendChipText}>{name}</Text>
                  </View>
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

      <SectionHeader title="Challenges" />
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
      <GhostButton title="Refresh squad" onPress={() => { loadBoard(); loadSocial(); }} />
      <Body>Achievements live in the Rewards tab, alongside your points and coupons.</Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  youCard: { borderColor: COLORS.accent },
  rank: { color: COLORS.secondary, fontSize: 15, fontWeight: "800", width: 18 },
  rowName: { color: COLORS.text, fontSize: 15, fontWeight: "700", flexShrink: 1 },
  rowSub: { color: COLORS.secondary, fontSize: 12, marginTop: 2 },
  cardTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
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
  friendChip: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  friendChipText: { color: COLORS.text, fontSize: 13, fontWeight: "700" },
  requestRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  requestActions: { flexDirection: "row", gap: 8 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  tiersPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 14,
    marginTop: 22,
  },
  tiersPillText: { color: COLORS.text, fontSize: 12, fontWeight: "700", lineHeight: 15 },
  tierRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  tierRule: { color: COLORS.secondary, fontSize: 12, flex: 1, textAlign: "right" },
  squadRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  rankAccent: { color: COLORS.accent },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#151a14",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarAccent: { backgroundColor: COLORS.accent },
  avatarText: { color: COLORS.text, fontSize: 13, fontWeight: "800" },
  avatarTextAccent: { color: "#101800" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  activeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.accent },
  rankUpPill: {
    backgroundColor: "rgba(183,255,0,0.16)",
    borderColor: COLORS.accent,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  rankUpText: { color: COLORS.accent, fontSize: 10, fontWeight: "800" },
  tierPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  tierPillText: { fontSize: 10.5, fontWeight: "700" },
  streakCol: { alignItems: "flex-end", gap: 2 },
  streakBig: { color: COLORS.text, fontSize: 19, fontWeight: "800", fontFamily: FONT_FAMILY },
  streakBigYou: { color: COLORS.accent },
  nextTierText: { color: COLORS.secondary, fontSize: 10.5 },
  actionPill: {
    backgroundColor: "#151a14",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  actionPillAccent: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  actionPillText: { color: COLORS.secondary, fontSize: 12, fontWeight: "800" },
  actionPillTextAccent: { color: "#101800" },
  inviteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    paddingVertical: 17,
  },
  inviteButtonText: { color: "#101800", fontSize: 16, fontWeight: "800" },
});
