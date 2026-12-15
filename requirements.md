# Requisitos — Simple Is

## Objetivo
Um editor móvel simples para preparar vídeos autorizados para redes sociais, com o título do link do YouTube visível no topo, formatos/cortes padrão, cor de fundo, modelos locais e compartilhamento nativo.

## Fluxo principal
1. O usuário cola um link do YouTube e solicita a leitura do título. O app valida um domínio oficial do YouTube, obtém metadados públicos pelo oEmbed e mantém o título na área fixa superior.
2. O app não baixa nem extrai mídia do YouTube. Para edição, o usuário importa um arquivo de vídeo local que esteja autorizado a usar.
3. O usuário escolhe um formato (9:16, 1:1, 4:5 ou 16:9), modo de enquadramento (preencher/cortar, ajustar ou esticar) e cor de fundo para a prévia.
4. O usuário pode gravar e reaplicar modelos no armazenamento local do aparelho.
5. No APK Android, a exportação cria um MP4 com formato/enquadramento por Media3 Transformer e abre o compartilhamento nativo; redes disponíveis dependem dos aplicativos instalados.

## Requisitos de produto
- Interface em português, simples, própria para uso com uma mão.
- Título do vídeo/link em faixa superior que não rola junto com o editor.
- Importação de arquivos de vídeo do aparelho via seletor de documentos.
- Opções de proporção e enquadramento predefinidas.
- Paleta de cores e campo de cor hexadecimal.
- Modelos persistidos localmente, sem conta ou upload.
- Exportação/compartilhamento de MP4 no Android.
- Compartilhamento direto via folha nativa para apps compatíveis instalados.
- A cor selecionada aparece na prévia e nos modelos; os espaços sem imagem no MP4 exportado pelo efeito Media3 usado nesta versão são pretos.

## Limites deliberados
- Não baixar vídeo, extrair áudio ou contornar restrições do YouTube. O link é usado apenas para título/metadados públicos.
- Não prometer postagem direta em uma rede social específica; o sistema Android apresenta os destinos instalados e o usuário confirma o envio.
- O arquivo de saída é processado no aparelho e não é enviado a um servidor pelo app.
