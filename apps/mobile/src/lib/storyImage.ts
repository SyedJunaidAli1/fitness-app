export interface StoryImageData {
  monthLabel: string;
  streakDays: number;
  workoutDays: number;
  activeMinutes: number;
  bestWeekday: string;
}

/**
 * Draws a 1080x1920 story-style PNG on a canvas and downloads it.
 * Web only — returns false on platforms without canvas (native uses the
 * device share sheet text instead).
 */
export function downloadStoryImage(data: StoryImageData): boolean {
  if (typeof document === "undefined") return false;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  ctx.fillStyle = "#050706";
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = "#101A10";
  ctx.fillRect(0, 0, 1080, 520);
  ctx.fillStyle = "#B7FF00";
  ctx.fillRect(80, 180, 920, 10);

  ctx.textAlign = "center";
  ctx.fillStyle = "#B7FF00";
  ctx.font = "800 44px system-ui, sans-serif";
  ctx.fillText(`REPUP · ${data.monthLabel.toUpperCase()} WRAPPED`, 540, 320);

  ctx.fillStyle = "#F4F7F2";
  ctx.font = "800 150px system-ui, sans-serif";
  ctx.fillText(`${data.streakDays}-day`, 540, 620);
  ctx.fillText("streak", 540, 790);

  ctx.font = "600 58px system-ui, sans-serif";
  ctx.fillStyle = "#A4AEA5";
  ctx.fillText(`${data.workoutDays} workout days this month`, 540, 1020);
  ctx.fillText(`${data.activeMinutes} minutes moved`, 540, 1130);
  ctx.fillText(
    data.bestWeekday === "—" ? "Best day: not enough data yet" : `Best day: ${data.bestWeekday}s`,
    540,
    1240,
  );

  ctx.fillStyle = "#F4F7F2";
  ctx.font = "800 52px system-ui, sans-serif";
  ctx.fillText("Every rep moves you forward.", 540, 1720);

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = "repup-wrapped.png";
  link.click();
  return true;
}
