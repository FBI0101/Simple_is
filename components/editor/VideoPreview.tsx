import { VideoView, useVideoPlayer } from "expo-video";
import { StyleSheet, View } from "react-native";

import { EditorText as Text } from "@/components/editor/EditorText";
import type { CropMode } from "@/lib/editor-options";

function VideoPlayback({
  uri,
  title,
  contentFit,
}: {
  uri: string;
  title: string;
  contentFit: "cover" | "contain" | "fill";
}) {
  const player = useVideoPlayer({ uri }, (instance) => {
    instance.loop = true;
    instance.muted = true;
  });

  return (
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      contentFit={contentFit}
      nativeControls
      accessibilityLabel={`Prévia de ${title}`}
    />
  );
}

export function VideoPreview({
  uri,
  title,
  aspectRatio,
  cropMode,
  backgroundColor,
}: {
  uri: string | null;
  title: string;
  aspectRatio: number;
  cropMode: CropMode;
  backgroundColor: string;
}) {
  const contentFit: "cover" | "contain" | "fill" =
    cropMode === "fit" ? "contain" : cropMode === "stretch" ? "fill" : "cover";

  return (
    <View style={[styles.frame, { aspectRatio, backgroundColor }]}>
      {uri ? (
        <VideoPlayback uri={uri} title={title} contentFit={contentFit} />
      ) : (
        <View style={styles.empty}>
          <View style={styles.playBadge}>
            <Text style={styles.play}>▶</Text>
          </View>
          <Text style={styles.emptyTitle}>Sua prévia aparece aqui</Text>
          <Text style={styles.emptyText}>Importe um vídeo autorizado para ajustar o enquadramento.</Text>
        </View>
      )}
      <View pointerEvents="none" style={styles.ratioTag}>
        <Text style={styles.ratioTagText}>PRÉVIA</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    borderRadius: 22,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(37,54,74,0.12)",
    justifyContent: "center",
  },
  empty: { alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },
  playBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(255,255,255,0.88)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  play: { color: "#25364A", fontSize: 19, marginLeft: 3 },
  emptyTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", textAlign: "center" },
  emptyText: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    maxWidth: 260,
  },
  ratioTag: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: "rgba(18,25,34,0.65)",
    borderRadius: 8,
  },
  ratioTagText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800", letterSpacing: 1.1 },
});
