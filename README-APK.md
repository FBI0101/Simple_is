# Simple Is — APK Android

Este repositório gera automaticamente um APK Android standalone com GitHub Actions. A variante release incorpora o bundle JavaScript e o downloader nativo, então abre sem Metro/Expo Go. O APK é assinado com a chave debug gerada no runner, não precisa de token da Expo nem de segredo de assinatura, e fica como artefato baixável da execução.

## Baixar o APK

1. Abra [Actions do repositório](https://github.com/FBI0101/Simple_is/actions).
2. Entre na execução mais recente de **Android APK** com status concluído.
3. Na seção **Artifacts**, baixe `simple-is-release-apk` e extraia `app-release.apk`.

Uma execução é iniciada a cada push para `main`; também é possível iniciar uma manualmente em **Actions → Android APK → Run workflow**. O artefato fica disponível por 30 dias. O workflow compila uma revisão fixada do wrapper Android com Python 3.13 antes de gerar o APK, que fica maior por incluir o runtime Python/yt-dlp.

O arquivo é standalone e instalável para teste, mas sua assinatura debug não serve para publicar na Play Store. Cada execução do GitHub usa uma chave debug nova; desinstale a versão anterior se o Android recusar a atualização por diferença de assinatura. A compilação é feita no GitHub Actions; o Dashboard do Manus não é necessário para esse fluxo.

## Fluxo e limites

- Cole um link do YouTube e toque em **Ler título** para exibir o título no cabeçalho fixo.
- No APK Android completo, confirme que você tem direito de baixar o vídeo e toque em **Baixar MP4 (até 720p)**. O yt-dlp roda no telefone, mostra progresso e carrega o arquivo no editor.
- O downloader não usa cookies/login, não contorna DRM/restrições e não baixa playlists. Use apenas vídeos próprios ou cujo download esteja autorizado pelo YouTube/titular. Vídeos privados, restritos ou sem MP4 compatível podem falhar.
- O downloader requer aparelho Android arm64. No Expo Go/Preview e em Android 32-bit, importe um arquivo local autorizado.
- Escolha 9:16, 1:1, 4:5 ou 16:9; use Preencher, Ajustar ou Esticar; escolha uma cor e salve um modelo no aparelho.
- **Exportar vídeo** gera um MP4 local com a proporção/enquadramento e abre a folha de compartilhamento do Android. Os apps disponíveis dependem do que estiver instalado no telefone.
- A cor acompanha a prévia e o modelo salvo; os espaços sem imagem no MP4 exportado nesta versão ficam pretos.
- O app não publica automaticamente nem envia mídia ao servidor. O arquivo baixado fica no armazenamento privado do app.

## Verificações do projeto

O workflow verifica TypeScript, testes e lint, compila o AAR yt-dlp da revisão fixada em `scripts/build-ytdlp-android.sh`, gera o projeto Android com Expo prebuild e monta o APK.
