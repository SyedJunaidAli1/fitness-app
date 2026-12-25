import { router } from "expo-router";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Share2,
  Sparkles,
  Trophy,
  Upload,
  X,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  AppHeader,
  Body,
  Card,
  COLORS,
  FONT_FAMILY,
  GhostButton,
  Pill,
  Screen,
} from "../components/ui";
import {
  MilestoneEmblemRing,
  SlideIllustration,
} from "../components/WrappedIllustration";
import { downloadStoryImage } from "../lib/storyImage";
import { exerciseById } from "../lib/fitness";
import {
  computeStreaks,
  dateKey,
  EMPTY_STATE,
  seedDemoActivity,
  todayKey,
  useStoredState,
} from "../lib/store";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_INITIALS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function WrappedScreen() {
  const { state, update } = useStoredState();
  const [shared, setShared] = useState(false);
  const [imageMsg, setImageMsg] = useState("");
  const [slide, setSlide] = useState(0);
  const [recapOpen, setRecapOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const quoteAnim = useRef(new Animated.Value(1)).current;

  const slideAnim = useRef(new Animated.Value(1)).current;
  const segmentAnim = useRef(new Animated.Value(0.45)).current;
  const modalScale = useRef(new Animated.Value(0.9)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const particleFloat = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(particleFloat, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(particleFloat, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    floatLoop.start();
    glowLoop.start();
    return () => {
      floatLoop.stop();
      glowLoop.stop();
    };
  }, [particleFloat, glowPulse]);

  useEffect(() => {
    slideAnim.setValue(0);
    segmentAnim.setValue(0.12);
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 18,
        bounciness: 8,
      }),
      Animated.timing(segmentAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [slide, slideAnim, segmentAnim]);

  const openRecap = () => {
    setRecapOpen(true);
    modalScale.setValue(0.88);
    modalOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(modalScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 16,
        bounciness: 10,
      }),
      Animated.timing(modalOpacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeRecap = () => {
    Animated.parallel([
      Animated.timing(modalOpacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.timing(modalScale, {
        toValue: 0.94,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start(() => setRecapOpen(false));
  };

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

  const yearPrefix = todayKey().slice(0, 4);
  const yearDays = state.completedDays.filter((d) => d.startsWith(yearPrefix)).length;
  const yearMinutes = Object.entries(state.completions)
    .filter(([day]) => day.startsWith(yearPrefix))
    .reduce(
      (sum, [, ids]) =>
        sum + ids.reduce((s, id) => s + (exerciseById.get(id)?.minutes ?? 0), 0),
      0,
    );
  const monthCounts = new Array(12).fill(0) as number[];
  for (const day of state.completedDays) {
    if (day.startsWith(yearPrefix)) {
      monthCounts[Number(day.slice(5, 7)) - 1] += 1;
    }
  }
  const bestMonth =
    yearDays > 0 ? MONTHS[monthCounts.indexOf(Math.max(...monthCounts))] : "—";

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const consistencyPct = daysInMonth ? Math.round((monthDays / daysInMonth) * 100) : 0;
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevPrefix = dateKey(prevDate).slice(0, 7);
  const prevMonthName = MONTHS[prevDate.getMonth()];
  const prevDays = state.completedDays.filter((d) => d.startsWith(prevPrefix)).length;
  const paceDiff = monthDays - prevDays;
  const paceText =
    paceDiff > 0
      ? `beating your ${prevMonthName} pace by ${paceDiff} day${paceDiff === 1 ? "" : "s"}`
      : paceDiff < 0
        ? `a little behind your ${prevMonthName} pace — comebacks count too`
        : `matching your ${prevMonthName} pace`;
  const exerciseCountMonth = Object.entries(state.completions)
    .filter(([day]) => day.startsWith(monthPrefix))
    .reduce((sum, [, ids]) => sum + ids.length, 0);

  const slides = [
    {
      eyebrow: "CONSISTENCY SCORE",
      big: `${monthDays} Days`,
      body: `You showed up ${consistencyPct}% of ${MONTHS[now.getMonth()]} — ${paceText}.`,
    },
    {
      eyebrow: "ACTIVE MINUTES",
      big: `${minutesThisMonth} min`,
      body: `Across ${exerciseCountMonth} exercise${exerciseCountMonth === 1 ? "" : "s"} in ${MONTHS[now.getMonth()]}. Small minutes add up.`,
    },
    {
      eyebrow: "LONGEST STREAK",
      big: `${streaks.longest} Days`,
      body: `Your best run so far. Current streak: ${streaks.current} day${streaks.current === 1 ? "" : "s"} and counting.`,
    },
    {
      eyebrow: "BEST DAY",
      big: bestWeekday === "—" ? "—" : `${bestWeekday}s`,
      body:
        bestWeekday === "—"
          ? "Complete your first workout to find your power day."
          : `You move most on ${bestWeekday}s. Plan your hardest session there.`,
    },
  ];
  const currentSlide = slides[slide];

  const persona =
    streaks.longest >= 14
      ? { title: "Unstoppable Mover", tagline: "Consistency is your superpower." }
      : streaks.longest >= 7
        ? { title: "Steady Builder", tagline: "One week+ of showing up for yourself." }
        : monthDays >= 4
          ? { title: "Momentum Finder", tagline: "Small sessions are stacking into a habit." }
          : { title: "Fresh Starter", tagline: "Every single rep starts a new streak." };
  const displayName = state.username?.trim() || "Mover";
  const goalLine = state.prefs?.goal
    ? `Focused on: ${state.prefs.goal}`
    : "No-guilt daily movement";

  const proudDialogues = [
    monthDays > 0
      ? `You chose yourself ${monthDays} day${monthDays === 1 ? "" : "s"} in ${MONTHS[now.getMonth()]}. Most people only talk about starting — you actually showed up.`
      : `You opened this app ready to grow. The very first rep is the hardest one, and you're right here.`,
    minutesThisMonth > 0
      ? `${minutesThisMonth} active minutes you'll never regret. Every single minute quietly built a stronger version of you.`
      : `Even 5 minutes today is a promise kept to yourself. Small steps always win.`,
    streaks.longest > 0
      ? `A ${streaks.longest}-day streak doesn't happen by accident. That's real discipline you earned, rep by rep.`
      : `Every unstoppable streak starts at Day 1. Be proud that you're building something lasting.`,
    bestWeekday !== "—"
      ? `${bestWeekday}s belong to you now. You're literally proving you can make fitness part of your week.`
      : `No perfection needed here — just one honest step forward, whenever you're ready.`,
    `Remember this feeling, ${displayName}: you kept your word to yourself when it would have been easier to skip.`,
  ];
  const currentDialogue = proudDialogues[quoteIdx % proudDialogues.length];

  const cycleDialogue = () => {
    quoteAnim.setValue(0);
    setQuoteIdx((idx) => (idx + 1) % proudDialogues.length);
    Animated.spring(quoteAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 8,
    }).start();
  };

  // Calendar aligned to real weekdays (Monday-first, matching Today's week row).
  type CalendarCell = { key: string; day: number; done: boolean; isToday: boolean };
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;
  const calendarWeeks: (CalendarCell | null)[][] = [];
  let week: (CalendarCell | null)[] = new Array(leadingBlanks).fill(null);
  for (let i = 1; i <= daysInMonth; i++) {
    const key = dateKey(new Date(now.getFullYear(), now.getMonth(), i));
    week.push({
      key,
      day: i,
      done: completedSet.has(key),
      isToday: key === todayKey(),
    });
    if (week.length === 7) {
      calendarWeeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    calendarWeeks.push(week);
  }

  const shareText = `My ${MONTHS[now.getMonth()]} wrapped: ${monthDays} workout days, ${minutesThisMonth} active minutes, longest streak ${streaks.longest} day${streaks.longest === 1 ? "" : "s"} on RepUp. Every rep moves you forward.`;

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

  const onSaveImage = () =>
    setImageMsg(
      downloadStoryImage({
        monthLabel: MONTHS[now.getMonth()],
        streakDays: streaks.current,
        workoutDays: monthDays,
        activeMinutes: minutesThisMonth,
        bestWeekday,
      })
        ? "Story image downloading — ready for Instagram."
        : "Image download works in the web app.",
    );

  return (
    <Screen>
      <AppHeader
        right={
          <Text style={styles.headerRight}>
            {MONTHS[now.getMonth()].slice(0, 3)} {now.getFullYear()} Wrapped
          </Text>
        }
      />

      <View style={styles.segments}>
        {slides.map((_, i) => (
          <View key={i} style={styles.segmentTrack}>
            {i < slide ? (
              <View style={[styles.segmentFill, { width: "100%" }]} />
            ) : i === slide ? (
              <Animated.View
                style={[
                  styles.segmentFill,
                  {
                    width: segmentAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0%", "100%"],
                    }),
                  },
                ]}
              />
            ) : null}
          </View>
        ))}
      </View>

      <Card style={styles.slideCard}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.particleDot,
            styles.particleTopRight,
            {
              opacity: glowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.85] }),
              transform: [
                {
                  translateY: particleFloat.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -7],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.particleDotSmall,
            styles.particleMidLeft,
            {
              opacity: glowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0.25] }),
              transform: [
                {
                  translateY: particleFloat.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-5, 4],
                  }),
                },
              ],
            },
          ]}
        />

        <View style={styles.slideTopRow}>
          <Pressable
            accessibilityRole="button"
            onPress={openRecap}
            style={styles.slidePill}
          >
            <Sparkles size={13} color={COLORS.accent} />
            <Text style={styles.slidePillText}>
              {displayName}&apos;s {MONTHS[now.getMonth()]}
            </Text>
          </Pressable>
          <Text style={styles.slideCounter}>
            {slide + 1} / {slides.length}
          </Text>
        </View>

        <Pressable accessibilityRole="button" onPress={openRecap}>
          <Animated.View
            style={[
              styles.slideMiddle,
              {
                opacity: slideAnim,
                transform: [
                  {
                    translateY: slideAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [10, 0],
                    }),
                  },
                  {
                    scale: slideAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.97, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.illustrationWrap}>
              <Animated.View
                style={{
                  transform: [
                    {
                      translateY: particleFloat.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -5],
                      }),
                    },
                  ],
                }}
              >
                <SlideIllustration
                  slideIndex={slide}
                  consistencyPct={consistencyPct}
                  weekdayCounts={weekdayCounts}
                />
              </Animated.View>
            </View>
            <Text style={styles.slideEyebrow}>{currentSlide.eyebrow}</Text>
            <Text
              style={styles.slideBig}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              {currentSlide.big}
            </Text>
            <Text style={styles.slideBody}>{currentSlide.body}</Text>
            <View style={styles.recapChip}>
              <Trophy size={13} color={COLORS.accent} />
              <Text style={styles.recapChipText}>Tap for {persona.title} Recap</Text>
            </View>
          </Animated.View>
        </Pressable>

        <View style={styles.slideFooter}>
          <View style={{ flex: 1 }}>
            <Text style={styles.slideFootTitle} numberOfLines={1}>
              {goalLine}
            </Text>
            <Text style={styles.slideFootSub}>@repup.club • No-guilt fitness</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSlide((s) => (s + slides.length - 1) % slides.length)}
            style={styles.arrowButton}
          >
            <ChevronLeft size={18} color={COLORS.text} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSlide((s) => (s + 1) % slides.length)}
            style={styles.arrowButton}
          >
            <ChevronRight size={18} color={COLORS.text} />
          </Pressable>
        </View>
      </Card>

      <Modal
        visible={recapOpen}
        transparent
        animationType="none"
        onRequestClose={closeRecap}
      >
        <Animated.View style={[styles.modalBackdrop, { opacity: modalOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeRecap} />
          <Animated.View
            style={[
              styles.modalCard,
              { opacity: modalOpacity, transform: [{ scale: modalScale }] },
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                styles.modalSparkleLeft,
                {
                  transform: [
                    {
                      translateY: particleFloat.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -8],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Sparkles size={18} color={COLORS.accent} />
            </Animated.View>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.modalSparkleRight,
                {
                  transform: [
                    {
                      translateY: particleFloat.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-6, 4],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Flame size={18} color={COLORS.accent} />
            </Animated.View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close recap dialog"
              onPress={closeRecap}
              style={styles.modalClose}
            >
              <X size={18} color={COLORS.secondary} />
            </Pressable>

            <MilestoneEmblemRing />
            <View style={styles.modalBadge}>
              <Trophy size={26} color="#101800" />
            </View>
            <Text style={styles.modalEyebrow}>
              {MONTHS[now.getMonth()].toUpperCase()} MILESTONE
            </Text>
            <Text style={styles.modalTitle}>Hey {displayName},</Text>
            <Text style={styles.modalPersona}>{persona.title}</Text>
            <Text style={styles.modalTagline}>{persona.tagline}</Text>

            <View style={styles.modalStats}>
              <View style={styles.modalStatBox}>
                <Text style={styles.modalStatVal}>{monthDays}</Text>
                <Text style={styles.modalStatLbl}>Days</Text>
              </View>
              <View style={styles.modalStatBox}>
                <Text style={styles.modalStatVal}>{minutesThisMonth}</Text>
                <Text style={styles.modalStatLbl}>Minutes</Text>
              </View>
              <View style={styles.modalStatBox}>
                <Text style={styles.modalStatVal}>{streaks.longest}d</Text>
                <Text style={styles.modalStatLbl}>Best Streak</Text>
              </View>
            </View>

            <Text style={styles.modalGoalNote}>{goalLine}</Text>

            <Pressable
              accessibilityRole="button"
              onPress={cycleDialogue}
              style={styles.dialogueBox}
            >
              <Animated.Text
                style={[
                  styles.dialogueText,
                  {
                    opacity: quoteAnim,
                    transform: [
                      {
                        translateY: quoteAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [6, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                &ldquo;{currentDialogue}&rdquo;
              </Animated.Text>
              <Text style={styles.dialogueHint}>Tap for another proud moment ↻</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void onShare();
                closeRecap();
              }}
              style={styles.modalPrimaryBtn}
            >
              <Upload size={16} color="#101800" />
              <Text style={styles.modalPrimaryText}>Share Milestone</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={closeRecap}
              style={styles.modalSecondaryBtn}
            >
              <Text style={styles.modalSecondaryText}>Keep Moving</Text>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </Modal>

      <Pressable accessibilityRole="button" onPress={onShare} style={styles.shareButton}>
        <Upload size={18} color="#101800" />
        <Text style={styles.shareButtonText}>
          {shared ? "Shared — nice" : "Share to Instagram Story"}
        </Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onSaveImage} style={styles.saveButton}>
        <Download size={17} color={COLORS.text} />
        <Text style={styles.saveButtonText}>Save Story Card</Text>
      </Pressable>
      {imageMsg ? <Body>{imageMsg}</Body> : null}

      <Card>
        <Text style={styles.sectionTitle}>{yearPrefix} so far</Text>
        <Body>
          {yearDays} workout days · {yearMinutes} active minutes · Best month: {bestMonth}
        </Body>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>
          {MONTHS[now.getMonth()]} calendar · best day: {bestWeekday}
        </Text>
        <View style={styles.calendarGrid}>
          <View style={styles.weekdayRow}>
            {WEEKDAY_INITIALS.map((label, i) => (
              <Text key={`${label}-${i}`} style={styles.weekdayLabel}>
                {label}
              </Text>
            ))}
          </View>
          {calendarWeeks.map((calendarWeek, wi) => (
            <View key={wi} style={styles.calendarWeek}>
              {calendarWeek.map((cell, ci) => (
                <View key={cell?.key ?? `blank-${wi}-${ci}`} style={styles.calendarCellWrap}>
                  {cell ? (
                    <View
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
                  ) : null}
                </View>
              ))}
            </View>
          ))}
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.accent }]} />
            <Text style={styles.legendText}>Workout day</Text>
            <View style={[styles.legendDot, styles.legendDotToday]} />
            <Text style={styles.legendText}>Today</Text>
          </View>
        </View>
      </Card>

      <View style={styles.shareHint}>
        <Share2 size={14} color={COLORS.secondary} />
        <Text style={styles.shareHintText}>
          Share uses your device share sheet, or copies the text on web.
        </Text>
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Streak reminders (in-app)</Text>
        <Body>
          Shows a “streak at risk” banner on the Today tab after this time when
          today&apos;s workout isn&apos;t done. Stored on this device — real push
          notifications are not set up yet.
        </Body>
        <View style={styles.chipsRow}>
          <Pill title="On" selected={state.reminderEnabled} onPress={() => update({ ...state, reminderEnabled: true })} />
          <Pill title="Off" selected={!state.reminderEnabled} onPress={() => update({ ...state, reminderEnabled: false })} />
          {["18:00", "20:00", "21:00"].map((time) => (
            <Pill
              key={time}
              title={time}
              selected={state.reminderTime === time}
              onPress={() => update({ ...state, reminderTime: time, reminderEnabled: true })}
            />
          ))}
        </View>
      </Card>

      {state.prefs && !state.demoSeeded ? (
        <GhostButton
          title="Load sample activity (demo)"
          onPress={() => update(seedDemoActivity(state))}
        />
      ) : null}
      {state.demoSeeded ? (
        <Body>Sample activity loaded — those lime squares are demo data.</Body>
      ) : null}
      <GhostButton
        title={state.demoSeeded ? "Reset demo & start fresh" : "Reset local data"}
        onPress={() => {
          update(EMPTY_STATE);
          router.replace("/");
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRight: { color: COLORS.secondary, fontSize: 13, fontWeight: "600" },
  segments: { flexDirection: "row", gap: 8 },
  segmentTrack: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#232823",
    overflow: "hidden",
  },
  segmentFill: { height: "100%", backgroundColor: COLORS.accent, borderRadius: 3 },
  slideCard: { padding: 22, gap: 0, overflow: "hidden" },
  particleDot: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.accent,
  },
  particleTopRight: { top: 68, right: 28 },
  particleDotSmall: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  particleMidLeft: { top: 104, left: 26 },
  slideTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  slidePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 13,
  },
  slidePillText: { color: COLORS.accent, fontSize: 12.5, fontWeight: "700" },
  slideCounter: { color: COLORS.secondary, fontSize: 13 },
  slideMiddle: { gap: 12, marginTop: 26, marginBottom: 30 },
  illustrationWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    marginBottom: 4,
  },
  recapChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "rgba(183,255,0,0.09)",
    borderColor: "rgba(183,255,0,0.22)",
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  recapChipText: { color: COLORS.accent, fontSize: 12, fontWeight: "700" },
  slideEyebrow: { color: COLORS.accent, fontSize: 13, fontWeight: "800", letterSpacing: 1.6 },
  slideBig: { color: COLORS.text, fontSize: 52, fontWeight: "800", lineHeight: 58, fontFamily: FONT_FAMILY },
  slideBody: { color: COLORS.secondary, fontSize: 19, lineHeight: 28 },
  slideFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 16,
  },
  slideFootTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  slideFootSub: { color: COLORS.secondary, fontSize: 12.5, marginTop: 2 },
  arrowButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderColor: COLORS.border,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    paddingVertical: 17,
  },
  shareButtonText: { color: "#101800", fontSize: 16, fontWeight: "800" },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: "#151a14",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 16,
  },
  saveButtonText: { color: COLORS.text, fontSize: 15, fontWeight: "800" },
  sectionTitle: { color: COLORS.text, fontSize: 15, fontWeight: "800", marginBottom: 10 },
  calendarGrid: { marginHorizontal: -2 },
  weekdayRow: { flexDirection: "row", marginBottom: 2 },
  weekdayLabel: {
    flex: 1,
    textAlign: "center",
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "700",
  },
  calendarWeek: { flexDirection: "row" },
  calendarCellWrap: { flex: 1, padding: 2 },
  cell: {
    aspectRatio: 1,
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
  legendRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendDotToday: { borderWidth: 1.5, borderColor: COLORS.accent, marginLeft: 10 },
  legendText: { color: COLORS.secondary, fontSize: 11.5 },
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
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  shareHint: { flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" },
  shareHintText: { color: COLORS.secondary, fontSize: 12 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(5,7,6,0.82)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: COLORS.card,
    borderColor: COLORS.accent,
    borderWidth: 1,
    borderRadius: 26,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  modalClose: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.05)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalSparkleLeft: { position: "absolute", top: 28, left: 28 },
  modalSparkleRight: { position: "absolute", top: 68, right: 32 },
  modalBadge: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  modalEyebrow: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.8,
    marginTop: 4,
  },
  modalTitle: { color: COLORS.secondary, fontSize: 15, fontWeight: "700" },
  modalPersona: { color: COLORS.text, fontSize: 26, fontWeight: "800", textAlign: "center", fontFamily: FONT_FAMILY },
  modalTagline: {
    color: COLORS.secondary,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 6,
  },
  modalStats: { flexDirection: "row", gap: 10, width: "100%", marginVertical: 4 },
  modalStatBox: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    gap: 2,
  },
  modalStatVal: { color: COLORS.accent, fontSize: 20, fontWeight: "800" },
  modalStatLbl: { color: COLORS.secondary, fontSize: 11.5, fontWeight: "600" },
  modalGoalNote: { color: COLORS.secondary, fontSize: 12.5, marginBottom: 2 },
  dialogueBox: {
    width: "100%",
    backgroundColor: "rgba(183,255,0,0.07)",
    borderColor: "rgba(183,255,0,0.22)",
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 8,
    gap: 6,
  },
  dialogueText: {
    color: COLORS.text,
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: "600",
    textAlign: "center",
    fontStyle: "italic",
  },
  dialogueHint: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  modalPrimaryBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 15,
    paddingVertical: 15,
  },
  modalPrimaryText: { color: "#101800", fontSize: 15, fontWeight: "800" },
  modalSecondaryBtn: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 15,
    paddingVertical: 13,
  },
  modalSecondaryText: { color: COLORS.text, fontSize: 14, fontWeight: "700" },
});
