import {
  ChevronLeft,
  ChevronRight,
  Download,
  Share2,
  Sparkles,
  Upload,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  AppHeader,
  Body,
  Card,
  COLORS,
  GhostButton,
  Pill,
  Screen,
} from "../components/ui";
import { downloadStoryImage } from "../lib/storyImage";
import { exerciseById } from "../lib/fitness";
import {
  computeStreaks,
  dateKey,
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
              <View style={[styles.segmentFill, { width: "45%" }]} />
            ) : null}
          </View>
        ))}
      </View>

      <Card style={styles.slideCard}>
        <View style={styles.slideTopRow}>
          <View style={styles.slidePill}>
            <Sparkles size={13} color={COLORS.accent} />
            <Text style={styles.slidePillText}>{MONTHS[now.getMonth()]} Wrapped</Text>
          </View>
          <Text style={styles.slideCounter}>
            {slide + 1} / {slides.length}
          </Text>
        </View>

        <View style={styles.slideMiddle}>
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
        </View>

        <View style={styles.slideFooter}>
          <View style={{ flex: 1 }}>
            <Text style={styles.slideFootTitle} numberOfLines={1}>
              Every rep moves you forward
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
  slideCard: { padding: 22, gap: 0 },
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
  slideMiddle: { gap: 14, marginTop: 64, marginBottom: 72 },
  slideEyebrow: { color: COLORS.accent, fontSize: 13, fontWeight: "800", letterSpacing: 1.6 },
  slideBig: { color: COLORS.text, fontSize: 52, fontWeight: "800", lineHeight: 58 },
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
});
