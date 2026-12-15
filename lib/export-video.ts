import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import * as Sharing from "expo-sharing";

import type { AspectPresetId, CropMode } from "@/lib/editor-options";
import { getAspectRatio } from "@/lib/editor-options";

export interface ExportVideoOptions {
  sourceUri: string;
  aspectPreset: AspectPresetId;
  cropMode: CropMode;
  title: string;
}

export async function exportAndShareVideo({
  sourceUri,
  aspectPreset,
  cropMode,
  title,
}: ExportVideoOptions): Promise<void> {
  if (!sourceUri) throw new Error("Escolha um vídeo antes de exportar.");
  if (Platform.OS !== "android") {
    throw new Error("A exportação de MP4 editado está disponível no APK Android.");
  }

  const { default: transformer, Layout, MimeType, VideoEffectType } = await import(
    "@hortemo/expo-media3-transformer"
  );
  const cacheDirectory = FileSystem.cacheDirectory;
  if (!cacheDirectory) throw new Error("Não encontrei a pasta temporária para exportação.");

  const layout =
    cropMode === "fit"
      ? Layout.SCALE_TO_FIT
      : cropMode === "stretch"
        ? Layout.STRETCH_TO_FIT
        : Layout.SCALE_TO_FIT_WITH_CROP;
  const outputUri = `${cacheDirectory}simple-is-${Date.now()}.mp4`;

  await transformer.transform({
    mediaItem: {
      uri: sourceUri,
      videoEffects: [
        {
          type: VideoEffectType.PresentationForAspectRatio,
          aspectRatio: getAspectRatio(aspectPreset),
          layout,
        },
      ],
    },
    outputPath: outputUri,
    videoMimeType: MimeType.VIDEO_H264,
    audioMimeType: MimeType.AUDIO_AAC,
  });

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("O compartilhamento de arquivos não está disponível neste aparelho.");
  }
  await Sharing.shareAsync(outputUri, {
    mimeType: "video/mp4",
    dialogTitle: `Compartilhar ${title || "vídeo"}`,
    UTI: "public.movie",
  });
}
