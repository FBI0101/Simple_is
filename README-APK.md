# Simple Is — APK Android

O projeto está preparado para gerar um APK Android de uso pessoal. A versão usa Expo/React Native, importa vídeos locais, mostra o título público de um link do YouTube, oferece proporções e modos de corte predefinidos, salva modelos no aparelho e prepara um MP4 editado no Android para abrir o compartilhamento nativo.

## Gerar o APK

No projeto **Simple Is** no Manus, abra a área de builds do app e escolha **Android APK (Personal use)**. Inicie a compilação e baixe o artefato quando o Dashboard indicar que terminou. A compilação de release é uma ação do proprietário no Dashboard; não foi executada nesta sessão e ainda não há um arquivo `.apk` neste diretório.

A exportação com corte/proporção usa o módulo Android Media3 incluído no projeto. Portanto, a prévia Web/Expo Go serve para explorar a interface, mas a exportação final deve ser testada no APK Android.

## Fluxo e limites

- Cole um link do YouTube e toque em **Ler título** para exibir o título no cabeçalho fixo. O app consulta apenas metadados públicos; não baixa o vídeo.
- Para editar, importe um vídeo local que você tenha autorização para usar.
- Escolha 9:16, 1:1, 4:5 ou 16:9; use Preencher, Ajustar ou Esticar; escolha uma cor e salve um modelo no aparelho.
- **Exportar vídeo** gera um MP4 local com a proporção/enquadramento e abre a folha de compartilhamento do Android. Os apps disponíveis dependem do que estiver instalado no telefone.
- A cor acompanha a prévia e o modelo salvo; os espaços sem imagem no MP4 exportado nesta versão ficam pretos.
- O app não publica automaticamente nem envia o vídeo para o servidor.

## Verificações feitas

`pnpm check`, `pnpm lint`, `pnpm test` e `pnpm exec expo install --check` foram executados; TypeScript, lint e compatibilidade Expo passaram, e os testes automatizados passaram (um teste preexistente de autenticação permanece ignorado pelo starter).
