import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BottomBar } from "../components/BottomBar";
import { COLORS } from "../components/ui";

export default function RootLayout() {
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
