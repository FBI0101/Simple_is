import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "@expo-google-fonts/inter";
import * as Clipboard from "expo-clipboard";
import * as DocumentPicker from "expo-document-picker";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EditorText as Text, EDITOR_FONTS } from "@/components/editor/EditorText";
import { OptionPill } from "@/components/editor/OptionPill";
import { VideoPreview } from "@/components/editor/VideoPreview";
import { useEditorTemplates } from "@/hooks/use-editor-templates";
import {
  ASPECT_PRESETS,
  BACKGROUND_COLORS,
  CROP_PRESETS,
  getAspectPreset,
  getAspectRatio,
  normalizeHexColor,
  type AspectPresetId,
  type CropMode,
  type EditorSettings,
} from "@/lib/editor-options";
import { exportAndShareVideo } from "@/lib/export-video";
import { downloadYouTubeVideo } from "@/lib/youtube-download";
import { fetchYouTubeTitle, getCanonicalYouTubeUrl } from "@/lib/youtube";

const COLORS = {
  ink: "#25364A",
  paper: "#F4F2EE",
  white: "#FFFFFF",
  muted: "#727B84",
  line: "#E4E2DE",
  coral: "#E98263",
  paleBlue: "#EAF0F4",
};

function SectionHeading({
  kicker,
  title,
  detail,
}: {
  kicker: string;
  title: string;
  detail?: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.kicker}>{kicker.toUpperCase()}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      {detail ? <Text style={styles.sectionDetail}>{detail}</Text> : null}
    </View>
  );
}

function ActionButton({
  label,
  icon,
  onPress,
  disabled = false,
  secondary = false,
  loading = false,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  loading?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        secondary ? styles.secondaryButton : styles.primaryButton,
        (disabled || loading) && styles.disabledButton,
        pressed && !(disabled || loading) && styles.pressedButton,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? COLORS.ink : COLORS.white} size="small" />
      ) : (
        <Ionicons name={icon} size={18} color={secondary ? COLORS.ink : COLORS.white} />
      )}
      <Text style={[styles.actionText, secondary && styles.secondaryActionText]}>{label}</Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  useFonts(EDITOR_FONTS);
  const [youtubeLink, setYoutubeLink] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [aspectPreset, setAspectPreset] = useState<AspectPresetId>("9:16");
  const [cropMode, setCropMode] = useState<CropMode>("fill");
  const [backgroundColor, setBackgroundColor] = useState("#25364A");
  const [customColor, setCustomColor] = useState("#25364A");
  const [templateName, setTemplateName] = useState("");
  const [busy, setBusy] = useState(false);
  const [readingTitle, setReadingTitle] = useState(false);
  const [downloadingYoutube, setDownloadingYoutube] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [authorizationConfirmed, setAuthorizationConfirmed] = useState(false);
  const [notice, setNotice] = useState("");
  const { templates, ready, saveTemplate, deleteTemplate } = useEditorTemplates();

  const settings = useMemo<EditorSettings>(
    () => ({ aspectPreset, cropMode, backgroundColor }),
    [aspectPreset, cropMode, backgroundColor],
  );
  const currentRatio = getAspectRatio(aspectPreset);
  const currentAspect = getAspectPreset(aspectPreset);

  const readTitle = useCallback(async () => {
    if (!youtubeLink.trim()) {
      setNotice("Cole primeiro um link de vídeo do YouTube.");
      return;
    }
    setReadingTitle(true);
    setNotice("");
    try {
      const title = await fetchYouTubeTitle(youtubeLink);
      setVideoTitle(title);
      setNotice("Título carregado. Para editar, importe ou baixe um vídeo que você tenha autorização para usar.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Não consegui ler esse link.");
    } finally {
      setReadingTitle(false);
    }
  }, [youtubeLink]);

  const downloadVideo = useCallback(async () => {
    const canonicalUrl = getCanonicalYouTubeUrl(youtubeLink);
    if (!canonicalUrl) {
      setNotice("Cole um link válido de vídeo do YouTube.");
      return;
    }
    if (!authorizationConfirmed) {
      setNotice("Confirme que você tem autorização para baixar este vídeo.");
      return;
    }

    setDownloadingYoutube(true);
    setDownloadProgress(0);
    setNotice("Verificando o título e preparando o download no aparelho…");
    try {
      const title = await fetchYouTubeTitle(canonicalUrl);
      setVideoTitle(title);
      const downloadedVideo = await downloadYouTubeVideo(canonicalUrl, (progress, etaSeconds) => {
        const roundedProgress = Math.round(progress);
        setDownloadProgress(roundedProgress);
        setNotice(
          etaSeconds > 0
            ? `Baixando MP4 no aparelho: ${roundedProgress}% · cerca de ${etaSeconds}s restantes.`
            : `Baixando MP4 no aparelho: ${roundedProgress}%.`,
        );
      });
      setVideoUri(downloadedVideo.uri);
      setNotice("Vídeo baixado e carregado no aparelho. Ajuste o formato e o enquadramento.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Não consegui baixar esse vídeo.");
    } finally {
      setDownloadingYoutube(false);
    }
  }, [authorizationConfirmed, youtubeLink]);

  const pasteLink = useCallback(async () => {
    try {
      const copiedText = await Clipboard.getStringAsync();
      if (!copiedText.trim()) {
        setNotice("A área de transferência está vazia.");
        return;
      }
      setYoutubeLink(copiedText.trim());
      setAuthorizationConfirmed(false);
      setNotice("Link colado. Toque em “Ler título” para continuar.");
    } catch {
      setNotice("Não consegui acessar a área de transferência. Cole o link no campo.");
    }
  }, []);

  const pickVideo = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "video/*",
        copyToCacheDirectory: true,
        multiple: false,
      });
      const asset = result.assets?.[0];
      if (result.canceled || !asset) return;
      setVideoUri(asset.uri);
      const readableName = asset.name.replace(/\.[a-zA-Z0-9]{2,5}$/, "").replace(/[_-]+/g, " ");
      setVideoTitle(readableName || "Vídeo importado");
      setNotice("Vídeo carregado. Ajuste o formato e enquadramento da prévia.");
    } catch {
      setNotice("Não consegui abrir esse arquivo. Tente escolher outro vídeo.");
    }
  }, []);

  const handleSaveTemplate = useCallback(async () => {
    try {
      await saveTemplate(templateName, settings);
      setTemplateName("");
      setNotice("Modelo salvo neste aparelho.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Não consegui salvar o modelo.");
    }
  }, [saveTemplate, settings, templateName]);

  const applyTemplate = useCallback((template: EditorSettings) => {
    setAspectPreset(template.aspectPreset);
    setCropMode(template.cropMode);
    setBackgroundColor(template.backgroundColor);
    setCustomColor(template.backgroundColor);
    setNotice("Modelo aplicado à prévia.");
  }, []);

  const handleExport = useCallback(async () => {
    if (!videoUri) {
      setNotice("Importe um vídeo autorizado antes de exportar.");
      return;
    }
    setBusy(true);
    setNotice("Preparando o MP4 no aparelho…");
    try {
      await exportAndShareVideo({
        sourceUri: videoUri,
        aspectPreset,
        cropMode,
        title: videoTitle,
      });
      setNotice("MP4 preparado. Escolha um dos aplicativos disponíveis para compartilhar.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Não consegui exportar esse vídeo.");
    } finally {
      setBusy(false);
    }
  }, [aspectPreset, cropMode, videoTitle, videoUri]);

  const selectCustomColor = useCallback((value: string) => {
    setCustomColor(value);
    const normalized = normalizeHexColor(value);
    if (normalized) setBackgroundColor(normalized);
  }, []);

  const titleForHeader = videoTitle || "Cole um link ou importe um vídeo";

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <View style={styles.fixedHeader}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Ionicons name="play" size={14} color={COLORS.white} />
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandName}>Simple Is</Text>
            <Text style={styles.brandTagline}>ESTÚDIO DE VÍDEO</Text>
          </View>
          <View style={styles.headerBadge}>
            <View style={styles.headerDot} />
            <Text style={styles.headerBadgeText}>{videoUri ? "VÍDEO PRONTO" : "NOVO PROJETO"}</Text>
          </View>
        </View>
        <Text style={styles.titleKicker}>TÍTULO DO VÍDEO</Text>
        <Text numberOfLines={2} style={styles.pinnedTitle}>
          {titleForHeader}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introRow}>
          <View style={styles.introCopy}>
            <Text style={styles.pageTitle}>Seu vídeo, no formato certo.</Text>
            <Text style={styles.pageSubtitle}>Cole um link autorizado para ver o título ou edite um vídeo local.</Text>
          </View>
          <View style={styles.introIcon}>
            <Ionicons name="scan-outline" size={22} color={COLORS.ink} />
          </View>
        </View>

        <View style={styles.card}>
          <SectionHeading
            kicker="01 · link"
            title="Título do YouTube"
            detail="No Android, você também pode baixar um MP4 autorizado diretamente no aparelho."
          />
          <View style={styles.linkInputRow}>
            <TextInput
              value={youtubeLink}
              onChangeText={(value) => {
                setYoutubeLink(value);
                setAuthorizationConfirmed(false);
              }}
              placeholder="Cole o link do vídeo"
              placeholderTextColor="#9AA1A8"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              onSubmitEditing={readTitle}
              style={styles.linkInput}
              accessibilityLabel="Link do YouTube"
            />
            <Pressable accessibilityRole="button" onPress={pasteLink} style={styles.pasteButton}>
              <Ionicons name="clipboard-outline" size={18} color={COLORS.ink} />
              <Text style={styles.pasteText}>Colar</Text>
            </Pressable>
          </View>
          <ActionButton
            label="Ler título"
            icon="text-outline"
            onPress={readTitle}
            loading={readingTitle}
            disabled={busy || downloadingYoutube}
            secondary
          />
          {Platform.OS === "android" ? (
            <View style={styles.downloadGroup}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: authorizationConfirmed }}
                onPress={() => setAuthorizationConfirmed((current) => !current)}
                style={styles.downloadConsentRow}
              >
                <Ionicons
                  name={authorizationConfirmed ? "checkmark-circle" : "ellipse-outline"}
                  size={20}
                  color={authorizationConfirmed ? COLORS.ink : COLORS.muted}
                />
                <Text style={styles.downloadConsentText}>
                  Confirmo que sou titular ou tenho autorização para baixar este vídeo.
                </Text>
              </Pressable>
              <Text style={styles.downloadDisclaimer}>
                Apenas MP4 até 720p, sem login ou cookies. Vídeos restritos ou sem formato compatível podem falhar.
              </Text>
              <ActionButton
                label={downloadingYoutube ? `Baixando ${downloadProgress}%…` : "Baixar MP4 (até 720p)"}
                icon="download-outline"
                onPress={downloadVideo}
                disabled={!youtubeLink.trim() || !authorizationConfirmed || busy}
                loading={downloadingYoutube}
              />
            </View>
          ) : (
            <Text style={styles.platformNote}>
              O download com yt-dlp está disponível no APK Android completo. No Preview, importe um arquivo local.
            </Text>
          )}
        </View>

        <View style={styles.importCard}>
          <View style={styles.importCopy}>
            <Text style={styles.importTitle}>Vai editar um vídeo?</Text>
            <Text style={styles.importDetail}>Escolha um arquivo que você tenha autorização para usar.</Text>
          </View>
          <ActionButton
            label="Importar vídeo"
            icon="folder-open-outline"
            onPress={pickVideo}
            disabled={busy || downloadingYoutube}
          />
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeading
            kicker="02 · enquadramento"
            title="Prévia do projeto"
            detail={`${currentAspect.label} · ${currentAspect.detail}`}
          />
          <VideoPreview
            uri={videoUri}
            title={titleForHeader}
            aspectRatio={currentRatio}
            cropMode={cropMode}
            backgroundColor={backgroundColor}
          />
        </View>

        <View style={styles.card}>
          <SectionHeading kicker="03 · proporção" title="Escolha o formato" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
            {ASPECT_PRESETS.map((preset) => (
              <OptionPill
                key={preset.id}
                label={preset.label}
                detail={preset.detail}
                selected={aspectPreset === preset.id}
                onPress={() => setAspectPreset(preset.id)}
              />
            ))}
          </ScrollView>
          <View style={styles.divider} />
          <SectionHeading kicker="04 · corte" title="Como preencher a tela" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillRow}>
            {CROP_PRESETS.map((preset) => (
              <OptionPill
                key={preset.id}
                label={preset.label}
                detail={preset.detail}
                selected={cropMode === preset.id}
                onPress={() => setCropMode(preset.id)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.card}>
          <SectionHeading
            kicker="05 · fundo"
            title="Escolha uma cor"
            detail="Usada na prévia quando o vídeo não ocupa todo o quadro."
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.swatchRow}>
            {BACKGROUND_COLORS.map((item) => {
              const selected = backgroundColor.toUpperCase() === item.value;
              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="button"
                  accessibilityLabel={`Fundo ${item.name}`}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setBackgroundColor(item.value);
                    setCustomColor(item.value);
                  }}
                  style={styles.swatchItem}
                >
                  <View style={[styles.swatch, { backgroundColor: item.value }, selected && styles.swatchSelected]}>
                    {selected ? <Ionicons name="checkmark" size={16} color={item.value === "#FFFFFF" ? COLORS.ink : COLORS.white} /> : null}
                  </View>
                  <Text style={styles.swatchLabel}>{item.name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.hexRow}>
            <View style={[styles.hexPreview, { backgroundColor }]} />
            <TextInput
              value={customColor}
              onChangeText={selectCustomColor}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={7}
              placeholder="#RRGGBB"
              placeholderTextColor="#9AA1A8"
              style={styles.hexInput}
              accessibilityLabel="Cor hexadecimal de fundo"
            />
            <Text style={styles.hexHint}>{normalizeHexColor(customColor) ? "HEX" : "Use #RRGGBB"}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <SectionHeading
            kicker="06 · modelos"
            title="Salvar este ajuste"
            detail="Modelos ficam guardados apenas neste aparelho."
          />
          <View style={styles.templateInputRow}>
            <TextInput
              value={templateName}
              onChangeText={setTemplateName}
              placeholder="Nome do modelo"
              placeholderTextColor="#9AA1A8"
              maxLength={32}
              style={styles.templateInput}
              accessibilityLabel="Nome do modelo"
            />
            <Pressable
              accessibilityRole="button"
              disabled={!templateName.trim()}
              onPress={handleSaveTemplate}
              style={[styles.saveButton, !templateName.trim() && styles.disabledButton]}
            >
              <Ionicons name="bookmark-outline" size={17} color={COLORS.white} />
              <Text style={styles.saveButtonText}>Salvar</Text>
            </Pressable>
          </View>
          {ready && templates.length > 0 ? (
            <View style={styles.savedTemplates}>
              {templates.map((template) => (
                <View key={template.id} style={styles.templateRow}>
                  <View style={styles.templateSwatch}>
                    <View style={[styles.templateDot, { backgroundColor: template.backgroundColor }]} />
                  </View>
                  <View style={styles.templateCopy}>
                    <Text numberOfLines={1} style={styles.templateTitle}>{template.name}</Text>
                    <Text style={styles.templateDetail}>
                      {template.aspectPreset} · {CROP_PRESETS.find((item) => item.id === template.cropMode)?.label ?? "Preencher"}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Aplicar modelo ${template.name}`}
                    onPress={() => applyTemplate(template)}
                    style={styles.useTemplateButton}
                  >
                    <Text style={styles.useTemplateText}>Usar</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Excluir modelo ${template.name}`}
                    onPress={async () => {
                      try {
                        await deleteTemplate(template.id);
                        setNotice("Modelo removido.");
                      } catch {
                        setNotice("Não consegui remover o modelo.");
                      }
                    }}
                    style={styles.deleteTemplateButton}
                  >
                    <Ionicons name="trash-outline" size={16} color="#7B8289" />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : ready ? (
            <View style={styles.emptyTemplates}>
              <Ionicons name="bookmark-outline" size={17} color="#929AA2" />
              <Text style={styles.emptyTemplateText}>Seus modelos salvos vão aparecer aqui.</Text>
            </View>
          ) : (
            <ActivityIndicator color={COLORS.ink} size="small" style={styles.templateLoader} />
          )}
        </View>

        <View style={styles.exportCard}>
          <View style={styles.exportHeadingRow}>
            <View style={styles.exportIcon}>
              <Ionicons name="share-social-outline" size={21} color={COLORS.white} />
            </View>
            <View style={styles.exportHeadingCopy}>
              <Text style={styles.exportTitle}>Exportar e compartilhar</Text>
              <Text style={styles.exportDetail}>Instagram · TikTok · Shorts · WhatsApp</Text>
            </View>
          </View>
          <Text style={styles.exportNote}>
            O MP4 é preparado no aparelho; no Android, escolha um dos apps instalados na folha de compartilhamento. A cor escolhida aparece na prévia e nos modelos; áreas vazias do MP4 exportado ficam pretas.
          </Text>
          <ActionButton
            label={busy ? "Exportando…" : "Exportar vídeo"}
            icon="arrow-up-circle-outline"
            onPress={handleExport}
            disabled={!videoUri || busy || downloadingYoutube}
            loading={busy}
          />
          {!videoUri ? <Text style={styles.exportDisabledHint}>Importe um vídeo para ativar a exportação.</Text> : null}
        </View>

        {notice ? (
          <View style={styles.notice} accessibilityLiveRegion="polite">
            <Ionicons name="information-circle-outline" size={18} color={COLORS.ink} />
            <Text style={styles.noticeText}>{notice}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar aviso" onPress={() => setNotice("")}>
              <Ionicons name="close" size={17} color={COLORS.muted} />
            </Pressable>
          </View>
        ) : null}
        <Text style={styles.footer}>Simple Is · download autorizado, edição e exportação no aparelho.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.paper },
  fixedHeader: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  brandRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.ink,
    marginRight: 10,
  },
  brandCopy: { flex: 1 },
  brandName: { color: COLORS.ink, fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  brandTagline: { color: COLORS.muted, fontSize: 8, fontWeight: "800", letterSpacing: 1.5, marginTop: 2 },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.paleBlue,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  headerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.coral, marginRight: 6 },
  headerBadgeText: { color: COLORS.ink, fontSize: 8, fontWeight: "800", letterSpacing: 0.5 },
  titleKicker: { color: COLORS.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.35, marginBottom: 4 },
  pinnedTitle: { color: COLORS.ink, fontSize: 17, lineHeight: 22, fontWeight: "700" },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 36 },
  introRow: { flexDirection: "row", alignItems: "center", marginBottom: 18 },
  introCopy: { flex: 1, paddingRight: 8 },
  pageTitle: { color: COLORS.ink, fontSize: 23, lineHeight: 29, fontWeight: "800", letterSpacing: -0.65 },
  pageSubtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 18, marginTop: 5 },
  introIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "#E8E3DA",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#ECEAE6",
    padding: 16,
    marginBottom: 14,
  },
  sectionBlock: { marginBottom: 18 },
  sectionHeading: { marginBottom: 12 },
  kicker: { color: COLORS.coral, fontSize: 9, fontWeight: "900", letterSpacing: 1.4, marginBottom: 4 },
  sectionTitle: { color: COLORS.ink, fontSize: 17, fontWeight: "800", letterSpacing: -0.2 },
  sectionDetail: { color: COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  linkInputRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  linkInput: {
    flex: 1,
    minHeight: 48,
    backgroundColor: "#F7F7F5",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 13,
    paddingHorizontal: 12,
    color: COLORS.ink,
    fontSize: 13,
  },
  pasteButton: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    marginLeft: 7,
    borderRadius: 13,
    backgroundColor: COLORS.paleBlue,
  },
  pasteText: { color: COLORS.ink, fontSize: 12, fontWeight: "700", marginLeft: 5 },
  actionButton: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  downloadGroup: { marginTop: 12, gap: 9 },
  downloadConsentRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2 },
  downloadConsentText: { flex: 1, color: COLORS.ink, fontSize: 11, lineHeight: 16, fontWeight: "700" },
  downloadDisclaimer: { color: COLORS.muted, fontSize: 10, lineHeight: 15 },
  platformNote: { color: COLORS.muted, fontSize: 11, lineHeight: 16, marginTop: 11 },
  primaryButton: { backgroundColor: COLORS.ink },
  secondaryButton: { backgroundColor: COLORS.paleBlue },
  disabledButton: { opacity: 0.46 },
  pressedButton: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  actionText: { color: COLORS.white, fontSize: 13, fontWeight: "800" },
  secondaryActionText: { color: COLORS.ink },
  importCard: {
    backgroundColor: "#EEE9E1",
    borderRadius: 21,
    padding: 16,
    marginBottom: 20,
  },
  importCopy: { marginBottom: 13 },
  importTitle: { color: COLORS.ink, fontSize: 16, fontWeight: "800" },
  importDetail: { color: COLORS.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  pillRow: { paddingRight: 4 },
  divider: { height: 1, backgroundColor: COLORS.line, marginVertical: 17 },
  swatchRow: { paddingVertical: 2, paddingRight: 4 },
  swatchItem: { alignItems: "center", marginRight: 13, width: 51 },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(37,54,74,0.14)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  swatchSelected: { borderColor: COLORS.ink, borderWidth: 2 },
  swatchLabel: { color: COLORS.muted, fontSize: 9, fontWeight: "600" },
  hexRow: { flexDirection: "row", alignItems: "center", marginTop: 14 },
  hexPreview: { width: 23, height: 23, borderRadius: 7, borderWidth: 1, borderColor: COLORS.line, marginRight: 9 },
  hexInput: {
    minWidth: 100,
    flex: 1,
    minHeight: 42,
    borderRadius: 11,
    backgroundColor: "#F7F7F5",
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 11,
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: "700",
  },
  hexHint: { color: COLORS.muted, fontSize: 10, marginLeft: 9 },
  templateInputRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  templateInput: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: "#F7F7F5",
    paddingHorizontal: 12,
    color: COLORS.ink,
    fontSize: 13,
  },
  saveButton: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: COLORS.ink,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  saveButtonText: { color: COLORS.white, fontSize: 12, fontWeight: "800" },
  savedTemplates: { marginTop: 12, borderTopWidth: 1, borderTopColor: COLORS.line },
  templateRow: { flexDirection: "row", alignItems: "center", paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: "#F0EFEC" },
  templateSwatch: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.paleBlue, alignItems: "center", justifyContent: "center", marginRight: 10 },
  templateDot: { width: 15, height: 15, borderRadius: 8, borderWidth: 1, borderColor: "rgba(37,54,74,0.2)" },
  templateCopy: { flex: 1, marginRight: 6 },
  templateTitle: { color: COLORS.ink, fontSize: 12, fontWeight: "800" },
  templateDetail: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  useTemplateButton: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 9, backgroundColor: COLORS.paleBlue },
  useTemplateText: { color: COLORS.ink, fontSize: 11, fontWeight: "800" },
  deleteTemplateButton: { paddingHorizontal: 7, paddingVertical: 7, marginLeft: 4 },
  emptyTemplates: { flexDirection: "row", alignItems: "center", marginTop: 13, paddingVertical: 6 },
  emptyTemplateText: { color: COLORS.muted, fontSize: 11, marginLeft: 8 },
  templateLoader: { marginTop: 14, alignSelf: "flex-start" },
  exportCard: { backgroundColor: COLORS.ink, borderRadius: 22, padding: 17, marginTop: 2 },
  exportHeadingRow: { flexDirection: "row", alignItems: "center", marginBottom: 13 },
  exportIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.13)", alignItems: "center", justifyContent: "center", marginRight: 11 },
  exportHeadingCopy: { flex: 1 },
  exportTitle: { color: COLORS.white, fontSize: 16, fontWeight: "800" },
  exportDetail: { color: "#D4DCE3", fontSize: 10, marginTop: 4 },
  exportNote: { color: "#D4DCE3", fontSize: 11, lineHeight: 16, marginBottom: 14 },
  exportDisabledHint: { color: "#D4DCE3", fontSize: 10, textAlign: "center", marginTop: 9 },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF0F4",
    borderRadius: 13,
    padding: 12,
    marginTop: 14,
    gap: 8,
  },
  noticeText: { flex: 1, color: COLORS.ink, fontSize: 11, lineHeight: 16 },
  footer: { color: COLORS.muted, fontSize: 10, textAlign: "center", marginTop: 18, marginBottom: 7 },
});
