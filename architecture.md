# Arquitetura — Simple Is

## Plataforma
- Expo Router, React Native e TypeScript no starter móvel Expo já inicializado.
- A tela principal vive em `app/(tabs)/index.tsx`; componentes de prévia e escolha de opções ficam em `components/editor/`.
- Regras puras de proporção/corte/cor ficam em `lib/editor-options.ts`; validação, URL canônica e título YouTube ficam em `lib/youtube.ts`.
- `lib/youtube-download.ts` liga a tela ao módulo Expo local `modules/simpleis-ytdlp/`; o módulo Kotlin chama yt-dlp dentro do processo Android e emite eventos de progresso.
- O AAR de yt-dlp não vem de um pacote Maven desatualizado: o GitHub Actions compila uma revisão fixada do repositório `ffmpegkit-maintained/yt-dlp-android` (commit `4af1947c8c6d2c227e59c325454e85f1e78f0759`) com Python 3.13 e o registra num repositório Maven local temporário, que o módulo Expo consome como dependência transitiva válida do APK. Essa revisão fixa yt-dlp 2026.11.23 e certifi 2026.11.20.
- O app seleciona somente MP4 até 720p (`best[ext=mp4][height<=720]`), sem fallback para resolução superior, e desativa playlists. Não injeta cookies/login nem ativa impersonação TLS. A saída fica em diretório privado `Movies/SimpleIs/<id>` do app, sem upload ao backend.
- O AAR oferece ABI arm64-v8a e x86_64; a configuração atual do APK inclui armeabi-v7a e arm64-v8a. Assim, o editor continua disponível em 32-bit, mas o downloader exige arm64.
- Modelos são salvos em AsyncStorage no dispositivo através de `hooks/use-editor-templates.ts`.
- Importação usa Expo DocumentPicker; reprodução usa Expo Video; compartilhamento usa Expo Sharing.
- A exportação Android importa sob demanda `@hortemo/expo-media3-transformer`, usa Media3 Transformer para enquadrar o vídeo e compartilha o MP4 local. Nenhum arquivo de mídia é enviado ao backend.

## Interface aprovada — Estúdio Editorial
**Movimento:** ferramenta editorial minimalista de estúdio, com superfícies claras e controles visíveis.

**Princípios:** hierarquia tipográfica simples; prévia em primeiro plano; escolhas editáveis sem menus profundos; avisos curtos e honestos sobre o que será exportado.

**Cores:** azul ardósia `#25364A` para estrutura e ação; fundo papel `#F4F2EE`; cartões brancos; coral `#E98263` como acento; cores de fundo da prévia selecionáveis.

**Layout:** cabeçalho e título do vídeo fixos; fluxo em coluna vertical com cartões largos, opções em linhas roláveis e botão de exportação ao final.

**Motivos de interface:** molduras de proporção no cartão de prévia; chips selecionados com contorno azul; pequenos marcadores de estado para link/vídeo/modelo.

**Interação:** controles diretos, feedback inline, confirmação explícita de direitos antes do download, modelo aplicado com um toque; prévia e seletor acompanham as escolhas.

**Animação:** transições nativas suaves e discretas; sem animação ornamental que atrase a edição.

**Tipografia:** Inter carregada no app, com títulos semibold/extra bold e texto auxiliar menor de alto contraste.

**Essência:** um estúdio de bolso para ajustar rapidamente um vídeo próprio antes de compartilhá-lo. Personalidade: claro, prático, cuidadoso.

**Voz:** microcopy curta, sem prometer recursos não realizados. Exemplos: “O título fica aqui em cima.” e “Importe um vídeo seu para editar e compartilhar.”

**Marca:** ícone quadrado geométrico com moldura de vídeo, botão de play e cantos de corte; sem texto incorporado no símbolo.

## Referências técnicas
- Expo Sharing SDK 58: https://docs.expo.dev/versions/latest/sdk/sharing/
- Expo Modules API / módulos locais: https://docs.expo.dev/more/create-expo-module/ e https://docs.expo.dev/modules/module-api/
- yt-dlp oficial — instalação Android via Termux: https://github.com/yt-dlp/yt-dlp/wiki/Installation
- Wrapper Android comunitário (MIT), revisão fixada pelo workflow: https://github.com/ffmpegkit-maintained/yt-dlp-android/tree/4af1947c8c6d2c227e59c325454e85f1e78f0759
- Termos do YouTube — restrições de acesso/download: https://www.youtube.com/static?template=terms
- Media3 Transformer — exemplo oficial de app de edição: https://developer.android.com/media/implement/editing-app
- Media3 `Presentation` documenta que as áreas vazias do quadro exportado são pretas: https://github.com/androidx/media/blob/release/libraries/effect/src/main/java/androidx/media3/effect/Presentation.java
- Módulo Expo/Android usado para exportação: https://github.com/hortemo/expo-media3-transformer (versão npm 1.0.1).

## Referências do build GitHub Actions
- Expo prebuild/Continuous Native Generation para gerar Android a partir da configuração: https://docs.expo.dev/workflow/continuous-native-generation/ (consultado em 2026-12-15).
- Compilação Android local/Gradle e uso de assinatura debug: https://docs.expo.dev/guides/local-app-production/ (documentação atualizada em 2026-11-02).
- Comandos/profiles para gerar APK instalável: https://docs.expo.dev/build-reference/apk/ (documentação atualizada em 2026-11-02).
- Setup Android SDK para GitHub Actions: https://github.com/android-actions/setup-android.
- Setup de pnpm e Python em GitHub Actions: https://github.com/pnpm/action-setup e https://github.com/actions/setup-python.
- Upload e retenção de artifacts: https://github.com/actions/upload-artifact (configurado no workflow para 30 dias).
