import { Platform } from "react-native";

import SimpleIsYtDlp from "../modules/simpleis-ytdlp/src/SimpleIsYtDlpModule";
import type { DownloadProgressEvent, DownloadResult } from "../modules/simpleis-ytdlp/src/SimpleIsYtDlp.types";
import { getCanonicalYouTubeUrl } from "./youtube";

export type DownloadProgressHandler = (progress: number, etaSeconds: number) => void;

export async function downloadYouTubeVideo(
  input: string,
  onProgress?: DownloadProgressHandler,
): Promise<DownloadResult> {
  if (Platform.OS !== "android") {
    throw new Error("O download com yt-dlp está disponível apenas no APK Android.");
  }

  const canonicalUrl = getCanonicalYouTubeUrl(input);
  if (!canonicalUrl) {
    throw new Error("Cole um link válido de vídeo do YouTube.");
  }

  if (!SimpleIsYtDlp) {
    throw new Error("Este recurso requer o APK completo do Simple Is; não está disponível no Expo Go.");
  }

  const requestId = `${Date.now()}-${Math.floor(Math.random() * 1_000_000_000)}`;
  const subscription = SimpleIsYtDlp.addListener(
    "onDownloadProgress",
    (event: DownloadProgressEvent) => {
      if (event.requestId === requestId) onProgress?.(event.progress, event.etaSeconds);
    },
  );

  try {
    return await SimpleIsYtDlp.downloadAsync(canonicalUrl, requestId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "erro desconhecido";
    if (message.includes("64 bits")) throw new Error(message);
    throw new Error(
      "Não consegui baixar este vídeo. Use apenas conteúdo público que você pode baixar; vídeos restritos ou sem MP4 compatível podem falhar.",
    );
  } finally {
    subscription.remove();
  }
}
