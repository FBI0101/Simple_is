# Requisitos — Simple Is

## Objetivo
Um editor Android simples para preparar vídeos autorizados para redes sociais. Mantém o título do link do YouTube no topo, permite obter um MP4 autorizado no aparelho ou importar arquivo local, ajustar proporção/corte/cor e compartilhar a exportação.

## Fluxo principal
1. O usuário cola um link oficial do YouTube. O app valida o ID e lê o título público via oEmbed; o título permanece na faixa superior.
2. No APK Android completo, o usuário confirma que é titular do vídeo ou tem autorização para baixá-lo. O yt-dlp roda no aparelho e tenta obter um MP4 até 720p para edição. A mídia não é enviada ao backend.
3. Se o link for inválido, o aparelho não tiver ABI arm64 compatível, o vídeo estiver restrito ou o YouTube não fornecer um formato MP4 compatível, o app informa o limite e mantém a importação local como alternativa.
4. O usuário escolhe formato (9:16, 1:1, 4:5 ou 16:9), enquadramento (preencher/cortar, ajustar ou esticar) e cor de fundo.
5. O usuário pode gravar e reaplicar modelos no armazenamento local do aparelho.
6. No Android, a exportação cria um MP4 com formato/enquadramento via Media3 Transformer e abre o compartilhamento nativo; os destinos dependem dos aplicativos instalados.

## Requisitos de produto
- Interface em português, simples e apropriada para uso com uma mão.
- Título do vídeo/link em faixa superior fixa.
- Validação restrita a links do YouTube e canonicalização antes do downloader.
- Download nativo no Android de MP4 até 720p, com progresso e armazenamento app-local; sem upload da mídia ao servidor.
- Confirmação explícita a cada link de que o usuário tem direito de baixar aquele conteúdo; a confirmação é desmarcada quando o link muda.
- Importação de arquivos de vídeo do aparelho via seletor de documentos como alternativa.
- Opções predefinidas de proporção e enquadramento, paleta de cores e campo hexadecimal.
- Modelos persistidos localmente, sem conta ou upload.
- Exportação/compartilhamento de MP4 no Android.
- Compartilhamento pela folha nativa para apps compatíveis instalados.
- A cor selecionada aparece na prévia e nos modelos; os espaços sem imagem no MP4 exportado pelo efeito Media3 usado nesta versão são pretos.

## Limites deliberados
- O download é destinado apenas a vídeos próprios ou cujo download esteja autorizado pelo YouTube/titular dos direitos. O app não faz login, não usa cookies, não contorna DRM ou restrições e não oferece downloads de playlists.
- O downloader funciona apenas no APK Android completo e em aparelhos arm64; Expo Go/Preview e Android 32-bit usam importação local. O app só seleciona arquivos MP4 até 720p e a disponibilidade depende do YouTube/yt-dlp, podendo falhar após mudanças na plataforma.
- Vídeos privados, restritos, que exijam autenticação ou sem MP4 compatível não são baixados; usar importação local como fallback.
- O arquivo baixado fica no armazenamento privado do app e é usado diretamente pelo editor; não é automaticamente publicado nem movido à galeria pública.
- O processamento/exportação ocorre no aparelho; nenhuma mídia é enviada ao servidor pelo app.
- Não prometer postagem direta em uma rede social específica; o sistema Android apresenta os destinos instalados e o usuário confirma o envio.
