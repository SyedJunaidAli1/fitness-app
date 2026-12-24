import { Redirect } from "expo-router";

/**
 * Legacy route kept for old links only. The exercise panel now lives on the
 * Today tab, so send anyone who lands here back to the single experience.
 */
export default function ExercisesScreen() {
  return <Redirect href="/" />;
}
