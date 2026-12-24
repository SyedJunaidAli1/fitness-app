import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { BottomBar } from "../components/BottomBar";
import { COLORS } from "../components/ui";

export default function RootLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
      <BottomBar />
    </View>
  );
}
