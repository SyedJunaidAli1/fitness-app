import { healthResponseSchema } from "@fitness/shared";
import { StyleSheet, Text, View } from "react-native";

// Placeholder screen proving the Expo Router + shared-package wiring.
// Product screens (streaks, exercises, leaderboard) come in later steps.
const sampleHealth = healthResponseSchema.parse({
  status: "ok",
  service: "fitness-api",
  db: "not-configured",
  timestamp: new Date().toISOString(),
});

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>FITNESS APP</Text>
      <Text style={styles.title}>One small step today</Text>
      <Text style={styles.body}>
        Architecture scaffold is running. API contract from shared package:{" "}
        {sampleHealth.service} is {sampleHealth.status}.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050706",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  eyebrow: {
    color: "#B7FF00",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 2,
  },
  title: {
    color: "#F4F7F2",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  body: {
    color: "#A4AEA5",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 340,
  },
});
