import {
  CalendarCheck,
  Check,
  Coffee,
  Crown,
  Flag,
  Footprints,
  Gauge,
  Gift,
  Lock,
  Shield,
  ShoppingBag,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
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
  ProgressBar,
  Screen,
  SectionHeader,
  StreakPill,
  Title,
} from "../components/ui";
import { BADGES } from "../lib/fitness";
import { computeStreaks, levelInfo, totalPoints, useStoredState } from "../lib/store";

/** Placeholder coupons only — tapping Claim never reveals a real code. */
const COUPONS: {
  id: string;
  title: string;
  threshold: number;
  Icon: LucideIcon;
  claimLabel: string;
}[] = [
  { id: "amazon", title: "Amazon ₹250 Gift Card", threshold: 10, Icon: ShoppingBag, claimLabel: "Claim Amazon Code" },
  { id: "starbucks", title: "Starbucks Free Cold Brew", threshold: 7, Icon: Coffee, claimLabel: "Claim Coffee Voucher" },
  { id: "nike", title: "Nike 15% Off Gear", threshold: 14, Icon: Footprints, claimLabel: "Claim Discount" },
];

const BADGE_ICONS: Record<string, LucideIcon> = {
  "first-step": Flag,
  "three-day": CalendarCheck,
  "week-warrior": Zap,
  consistent: Trophy,
  unstoppable: Shield,
  legend: Crown,
};

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function RewardsScreen() {
  const { state, update } = useStoredState();
  const points = totalPoints(state);
  const level = levelInfo(points);
  const streaks = computeStreaks(state.completedDays);
  const longest = streaks.longest;
  const claimed = state.claimedCoupons ?? [];
  const readyCount = COUPONS.filter(
    (c) => longest >= c.threshold && !claimed.includes(c.id),
  ).length;
  const earnedBadges = BADGES.filter((b) => longest >= b.thresholdDays);
  const [unlockNotice, setUnlockNotice] = useState<string | null>(null);
  const noticeAnim = useRef(new Animated.Value(0)).current;
  const cardScales = useRef<Record<string, Animated.Value>>({}).current;
  const prevLongestRef = useRef<number | null>(null);

  const triggerNotice = (text: string) => {
    setUnlockNotice(text);
    noticeAnim.setValue(0);
    Animated.timing(noticeAnim, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    if (!unlockNotice) return;
    const timer = setTimeout(() => {
      Animated.timing(noticeAnim, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }).start(() => setUnlockNotice(null));
    }, 3600);
    return () => clearTimeout(timer);
  }, [unlockNotice, noticeAnim]);

  useEffect(() => {
    const prev = prevLongestRef.current;
    prevLongestRef.current = longest;
    if (prev === null || longest <= prev) return;
    const newlyUnlocked = COUPONS.filter((c) => prev < c.threshold && longest >= c.threshold);
    const newlyEarned = BADGES.filter((b) => prev < b.thresholdDays && longest >= b.thresholdDays);
    for (const item of [...newlyUnlocked, ...newlyEarned]) {
      if (!cardScales[item.id]) cardScales[item.id] = new Animated.Value(1);
      cardScales[item.id].setValue(0.92);
      Animated.spring(cardScales[item.id], {
        toValue: 1,
        useNativeDriver: true,
        speed: 14,
        bounciness: 14,
      }).start();
    }
    if (newlyUnlocked.length > 0) {
      triggerNotice(`Reward unlocked: ${newlyUnlocked[0].title}!`);
    } else if (newlyEarned.length > 0) {
      triggerNotice(`Badge earned: ${newlyEarned[0].title}!`);
    }
  }, [longest, cardScales]);

  const onClaim = (id: string, title: string) => {
    if (claimed.includes(id)) return;
    if (!cardScales[id]) cardScales[id] = new Animated.Value(1);
    cardScales[id].setValue(0.96);
    Animated.spring(cardScales[id], {
      toValue: 1,
      useNativeDriver: true,
      speed: 16,
      bounciness: 12,
    }).start();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    update({ ...state, claimedCoupons: [...claimed, id] });
    triggerNotice(`Claimed ${title}`);
  };

  return (
    <Screen>
      <AppHeader right={<StreakPill days={streaks.current} />} />
      <Eyebrow>EFFORT FEELS WORTHWHILE</Eyebrow>
      <Title>Rewards &amp; Coupons</Title>

      <Card style={styles.heroCard}>
        <View style={styles.pointsBlock}>
          <Gift size={22} color={COLORS.accent} />
          <View>
            <Text style={styles.pointsNumber}>{points}</Text>
            <Text style={styles.pointsLabel}>points</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={{ flex: 1, gap: 6 }}>
          <View style={styles.levelRow}>
            <Gauge size={16} color={COLORS.accent} />
            <Text style={styles.nextTitle}>Level {level.level}</Text>
          </View>
          <ProgressBar value={level.progress} />
          <Text style={styles.nextSub}>
            {level.pointsToNext} pts to level {level.level + 1}
          </Text>
        </View>
      </Card>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Streak Coupons</Text>
        <Text style={[styles.readyText, readyCount === 0 && styles.readyTextMuted]}>
          {readyCount > 0
            ? `${readyCount} ready to claim`
            : longest === 0
              ? "Keep a streak to unlock"
              : "Nothing new to claim"}
        </Text>
      </View>

      {unlockNotice ? (
        <Animated.View
          style={[
            styles.noticeBanner,
            {
              opacity: noticeAnim,
              transform: [
                {
                  translateY: noticeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-6, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Gift size={15} color="#101800" />
          <Text style={styles.noticeText}>{unlockNotice}</Text>
        </Animated.View>
      ) : null}

      {COUPONS.map((coupon) => {
        const unlocked = longest >= coupon.threshold;
        const isClaimed = claimed.includes(coupon.id);
        const Icon = coupon.Icon;
        if (!cardScales[coupon.id]) cardScales[coupon.id] = new Animated.Value(1);
        return (
          <Animated.View
            key={coupon.id}
            style={{ transform: [{ scale: cardScales[coupon.id] }] }}
          >
            <Card style={unlocked ? styles.unlockedCard : undefined}>
              <View style={styles.couponTop}>
                <View style={[styles.couponIconBox, unlocked && styles.couponIconBoxAccent]}>
                  <Icon size={22} color={unlocked ? "#101800" : COLORS.secondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.couponTitle}>{coupon.title}</Text>
                  <Text style={styles.couponSub}>
                    {unlocked
                      ? `Unlocked at ${coupon.threshold}-day streak`
                      : `${coupon.threshold - longest} more day${coupon.threshold - longest === 1 ? "" : "s"} (${coupon.threshold}-day streak)`}
                  </Text>
                </View>
                {unlocked ? (
                  <View style={styles.unlockedPill}>
                    <Text style={styles.unlockedPillText}>Unlocked</Text>
                  </View>
                ) : (
                  <Lock size={18} color={COLORS.secondary} />
                )}
              </View>
              {unlocked ? (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isClaimed }}
                    disabled={isClaimed}
                    onPress={() => onClaim(coupon.id, coupon.title)}
                    style={[styles.claimButton, isClaimed && styles.claimButtonDone]}
                  >
                    {isClaimed ? (
                      <Check size={16} color={COLORS.accent} strokeWidth={2.8} />
                    ) : null}
                    <Text
                      style={[
                        styles.claimButtonText,
                        isClaimed && styles.claimButtonTextDone,
                      ]}
                    >
                      {isClaimed ? "Placeholder claimed" : coupon.claimLabel}
                    </Text>
                  </Pressable>
                  {isClaimed ? (
                    <Text style={styles.placeholderNote}>
                      Placeholder only — no code was issued. Real codes are not part of
                      this prototype.
                    </Text>
                  ) : null}
                </>
              ) : (
                <ProgressBar value={longest / coupon.threshold} />
              )}
            </Card>
          </Animated.View>
        );
      })}

      <Body>
        Coupons are placeholders — no real discount codes are issued. Points come
        from finished exercises (10) and completed days (25).
      </Body>

      <SectionHeader
        title="Achievements"
        right={`${earnedBadges.length} / ${BADGES.length} earned`}
      />
      <View style={styles.grid}>
        {BADGES.map((badge) => {
          const earned = longest >= badge.thresholdDays;
          const Icon = BADGE_ICONS[badge.id] ?? Flag;
          if (!cardScales[badge.id]) cardScales[badge.id] = new Animated.Value(1);
          return (
            <Animated.View
              key={badge.id}
              style={[styles.gridItem, { transform: [{ scale: cardScales[badge.id] }] }]}
            >
              <Card style={[styles.badgeCard, earned ? styles.earnedCard : styles.lockedCard]}>
                <View style={[styles.badgeIconCircle, earned && styles.badgeIconCircleEarned]}>
                  <Icon size={18} color={earned ? "#101800" : COLORS.secondary} />
                </View>
                <Text style={styles.badgeName}>{badge.title}</Text>
                <Text style={styles.badgeSub}>
                  {earned ? badge.description : `${longest} / ${badge.thresholdDays} days`}
                </Text>
                {!earned ? <ProgressBar value={longest / badge.thresholdDays} /> : null}
              </Card>
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: { flexDirection: "row", alignItems: "center", gap: 16 },
  pointsBlock: { flexDirection: "row", alignItems: "center", gap: 10 },
  pointsNumber: { color: COLORS.text, fontSize: 30, fontWeight: "800", fontFamily: FONT_FAMILY },
  pointsLabel: { color: COLORS.secondary, fontSize: 12, fontWeight: "700" },
  divider: { width: 1, alignSelf: "stretch", backgroundColor: COLORS.border },
  levelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  nextTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  nextSub: { color: COLORS.secondary, fontSize: 12 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 6,
  },
  sectionTitle: { color: COLORS.text, fontSize: 20, fontWeight: "800" },
  readyText: { color: COLORS.accent, fontSize: 12, fontWeight: "800", flexShrink: 1, textAlign: "right" },
  readyTextMuted: { color: COLORS.secondary, fontWeight: "600" },
  noticeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  noticeText: { color: "#101800", fontSize: 13, fontWeight: "800", flex: 1 },
  couponTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  couponIconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#151a14",
    alignItems: "center",
    justifyContent: "center",
  },
  couponIconBoxAccent: { backgroundColor: COLORS.accent },
  couponTitle: { color: COLORS.text, fontSize: 16, fontWeight: "800", lineHeight: 21 },
  couponSub: { color: COLORS.secondary, fontSize: 13, marginTop: 3 },
  unlockedPill: {
    backgroundColor: COLORS.accent,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  unlockedPillText: { color: "#101800", fontSize: 11, fontWeight: "800" },
  unlockedCard: { borderColor: COLORS.accent },
  claimButton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  claimButtonDone: {
    backgroundColor: "rgba(183,255,0,0.08)",
    borderColor: "rgba(183,255,0,0.32)",
    borderWidth: 1,
  },
  claimButtonText: { color: "#101800", fontSize: 15, fontWeight: "800" },
  claimButtonTextDone: { color: COLORS.accent },
  placeholderNote: { color: COLORS.secondary, fontSize: 12, lineHeight: 17 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 },
  gridItem: { width: "47.5%" },
  badgeCard: { flex: 1 },
  lockedCard: { opacity: 0.75 },
  earnedCard: { borderColor: COLORS.accent },
  badgeIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#151a14",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeIconCircleEarned: { backgroundColor: COLORS.accent },
  badgeName: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginTop: 2 },
  badgeSub: { color: COLORS.secondary, fontSize: 12, lineHeight: 17 },
});
