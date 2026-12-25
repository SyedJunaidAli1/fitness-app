import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BottomBar } from "../components/BottomBar";
import { COLORS } from "../components/ui";

const MANROPE_CSS_URL =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap";

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    if (!document.getElementById("repup-manrope-font")) {
      const link = document.createElement("link");
      link.id = "repup-manrope-font";
      link.rel = "stylesheet";
      link.href = MANROPE_CSS_URL;
      document.head.appendChild(link);
    }
    if (!document.getElementById("repup-base-style")) {
      const style = document.createElement("style");
      style.id = "repup-base-style";
      style.textContent =
        "html, body { background-color: #020302; font-family: 'Manrope', system-ui, -apple-system, sans-serif; } * { font-family: 'Manrope', system-ui, -apple-system, sans-serif; }";
      document.head.appendChild(style);
    }
  }, []);

  return (
    <SafeAreaProvider>
      <View style={styles.outer}>
        <View style={styles.phoneFrame}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: COLORS.bg },
              animation: "fade",
            }}
          />
          <BottomBar />
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: Platform.OS === "web" ? "#020302" : COLORS.bg,
    alignItems: "center",
  },
  phoneFrame: {
    flex: 1,
    width: "100%",
    maxWidth: 480,
    backgroundColor: COLORS.bg,
    overflow: "hidden",
    ...(Platform.OS === "web"
      ? {
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: "rgba(255,255,255,0.08)",
        }
      : null),
  },
});
