# Simple Is — APK Android

Este repositório gera automaticamente um APK Android de teste com GitHub Actions. O fluxo compila o projeto nativo no runner do GitHub, não precisa de token da Expo nem de chave própria de assinatura, e deixa o arquivo como artefato baixável da execução.

## Baixar o APK

1. Abra [Actions do repositório](https://github.com/FBI0101/Simple_is/actions).
2. Entre na execução mais recente de **Android APK** com status concluído.
3. Na seção **Artifacts**, baixe `simple-is-debug-apk` e extraia `app-debug.apk`.

Uma execução é iniciada a cada push para `main`; também é possível iniciar uma manualmente em **Actions → Android APK → Run workflow**. O artefato fica disponível por 30 dias. Para gerar outro, use **Run workflow** ou envie uma nova alteração para `main`.

O arquivo é um APK de **debug**, instalável em um dispositivo Android para teste. Não é um APK de release assinado para distribuição pela Play Store. A compilação é feita no GitHub Actions; o Dashboard do Manus não é necessário para esse fluxo.

## Fluxo e limites

- Cole um link do YouTube e toque em **Ler título** para exibir o título no cabeçalho fixo. O app consulta apenas metadados públicos; não baixa o vídeo.
- Para editar, importe um vídeo local que você tenha autorização para usar.
- Escolha 9:16, 1:1, 4:5 ou 16:9; use Preencher, Ajustar ou Esticar; escolha uma cor e salve um modelo no aparelho.
- **Exportar vídeo** gera um MP4 local com a proporção/enquadramento e abre a folha de compartilhamento do Android. Os apps disponíveis dependem do que estiver instalado no telefone.
- A cor acompanha a prévia e o modelo salvo; os espaços sem imagem no MP4 exportado nesta versão ficam pretos.
- O app não publica automaticamente nem envia o vídeo para o servidor.

## Verificações do projeto

O TypeScript, lint, testes e compatibilidade das dependências Expo passaram localmente. O workflow repete TypeScript, testes e lint antes de compilar o APK.
