import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from "@expo-google-fonts/inter";
import { StyleSheet, Text, type TextProps, type TextStyle } from "react-native";

export const EDITOR_FONTS = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
};

function familyForWeight(weight: TextStyle["fontWeight"]): string {
  if (weight === "800" || weight === "900" || weight === "bold") return "Inter_800ExtraBold";
  if (weight === "700") return "Inter_700Bold";
  if (weight === "600") return "Inter_600SemiBold";
  if (weight === "500") return "Inter_500Medium";
  return "Inter_400Regular";
}

export function EditorText({ style, ...props }: TextProps) {
  const weight = StyleSheet.flatten(style)?.fontWeight;
  return <Text {...props} style={[style, { fontFamily: familyForWeight(weight) }]} />;
}
