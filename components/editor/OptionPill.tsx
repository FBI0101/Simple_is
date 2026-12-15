import { Pressable, StyleSheet } from "react-native";

import { EditorText as Text } from "@/components/editor/EditorText";

const INK = "#25364A";

export function OptionPill({
  label,
  detail,
  selected,
  onPress,
}: {
  label: string;
  detail?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.pill, selected ? styles.selected : styles.unselected]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
      {detail ? <Text style={[styles.detail, selected && styles.selectedDetail]}>{detail}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 42,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: "center",
    marginRight: 8,
  },
  selected: { backgroundColor: INK, borderColor: INK },
  unselected: { backgroundColor: "#FFFFFF", borderColor: "#E2E1DE" },
  label: { color: INK, fontSize: 13, fontWeight: "700" },
  selectedLabel: { color: "#FFFFFF" },
  detail: { color: "#757D86", fontSize: 10, marginTop: 2 },
  selectedDetail: { color: "#E0E6EC" },
});
