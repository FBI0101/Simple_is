# Arquitetura — Simple Is

## Plataforma
- Expo Router, React Native e TypeScript no starter móvel Expo já inicializado.
- A tela principal vive em `app/(tabs)/index.tsx`; componentes de prévia e escolha de opções ficam em `components/editor/`.
- Regras puras de proporção/corte/cor ficam em `lib/editor-options.ts`; validação e leitura do título YouTube ficam em `lib/youtube.ts`.
- Modelos são salvos em AsyncStorage no dispositivo, através de `hooks/use-editor-templates.ts`.
- Importação usa Expo DocumentPicker; reprodução usa Expo Video; compartilhamento usa Expo Sharing.
- A exportação Android importa sob demanda `@hortemo/expo-media3-transformer`, usa Media3 Transformer para enquadrar o vídeo e compartilha o MP4 local. Nenhum arquivo de mídia é enviado ao backend.

## Interface aprovada — Estúdio Editorial
**Movimento:** ferramenta editorial minimalista de estúdio, com superfícies claras e controles visíveis.

**Princípios:** hierarquia tipográfica simples; prévia em primeiro plano; escolhas editáveis sem menus profundos; avisos curtos e honestos sobre o que será exportado.

**Cores:** azul ardósia `#25364A` para estrutura e ação; fundo papel `#F4F2EE`; cartões brancos; coral `#E98263` como acento; cores de fundo da prévia selecionáveis.

**Layout:** cabeçalho e título do vídeo fixos; fluxo em coluna vertical com cartões largos, opções em linhas roláveis e botão de exportação ao final.

**Motivos de interface:** molduras de proporção no cartão de prévia; chips selecionados com contorno azul; pequenos marcadores de estado para link/vídeo/modelo.

**Interação:** controles diretos, feedback inline, modelo aplicado com um toque; prévia e seletor acompanham as escolhas.

**Animação:** transições nativas suaves e discretas; sem animação ornamental que atrase a edição.

**Tipografia:** Inter carregada no app, com títulos semibold/extra bold e texto auxiliar menor de alto contraste.

**Essência:** um estúdio de bolso para ajustar rapidamente um vídeo próprio antes de compartilhá-lo. Personalidade: claro, prático, cuidadoso.

**Voz:** microcopy curta, sem prometer recursos não realizados. Exemplos: “O título fica aqui em cima.” e “Importe um vídeo seu para editar e compartilhar.”

**Marca:** ícone quadrado geométrico com moldura de vídeo, botão de play e cantos de corte; sem texto incorporado no símbolo.

## Referências técnicas
- Expo Sharing SDK 58: https://docs.expo.dev/versions/latest/sdk/sharing/
- Media3 Transformer — exemplo oficial de app de edição: https://developer.android.com/media/implement/editing-app
- Media3 `Presentation` documenta que as áreas vazias do quadro exportado são pretas: https://github.com/androidx/media/blob/release/libraries/effect/src/main/java/androidx/media3/effect/Presentation.java
- Módulo Expo/Android usado para exportação: https://github.com/hortemo/expo-media3-transformer (versão npm 1.0.1).

## Referências do build GitHub Actions
- Expo prebuild/Continuous Native Generation para gerar Android a partir da configuração: https://docs.expo.dev/workflow/continuous-native-generation/ (consultado em 2026-12-15).
- Compilação Android local/Gradle e uso de assinatura debug: https://docs.expo.dev/guides/local-app-production/ (documentação atualizada em 2026-11-02).
- Comandos/profiles para gerar APK instalável: https://docs.expo.dev/build-reference/apk/ (documentação atualizada em 2026-11-02).
- Setup Android SDK para GitHub Actions: https://github.com/android-actions/setup-android.
- Setup do pnpm em GitHub Actions: https://github.com/pnpm/action-setup.
- Upload e retenção de artifacts no GitHub Actions: https://github.com/actions/upload-artifact (configurado no workflow para 30 dias).
