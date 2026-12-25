import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BottomBar } from "../components/BottomBar";
import { COLORS } from "../components/ui";

const MANROPE_CSS_URL =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap";

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    if (document.getElementById("repup-manrope-font")) return;
    const link = document.createElement("link");
    link.id = "repup-manrope-font";
    link.rel = "stylesheet";
    link.href = MANROPE_CSS_URL;
    document.head.appendChild(link);
  }, []);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
        <BottomBar />
      </View>
    </SafeAreaProvider>
  );
}
