# Caminho Suave v1 — relatório de verificação local

Preparado em 19/12/2026, **sem push**: os arquivos estão prontos para
publicar no repositório `badwolf3001/caminho-suave` (GitHub Pages) quando
o mantenedor aprovar. A ativação do Pages nas configurações do repositório
ainda precisa ser feita (Settings → Pages → Deploy from a branch, `main`,
`/ (root)`).

## Verificado aqui

- Sintaxe do JavaScript inline do `index.html` e do `service-worker.js`
  (`node --check`), sem erros.
- `manifest.webmanifest` e `localizacoes.json` são JSON válido; o manifesto
  é pt-BR, `display: standalone`, ícone SVG; a lista central inicial está
  vazia (versão 1, `itens: {}`, nenhum item fictício).
- Lógica do núcleo exercitada em Node com casos simulados, executando o
  próprio script do `index.html` com stubs de DOM/localStorage:
  - **merge central/local**: localização aprendida no aparelho prevalece
    sobre a central; a central prevalece sobre a de demonstração; item só
    de demonstração aparece apenas quando nada mais o define;
  - **exportação sem demonstração**: com um item demo e um item real
    aprendido, o arquivo exportado contém **só o real** (os GTINs de
    demonstração são excluídos sempre, no compartilhar e no download);
  - nome do arquivo de exportação nasce num lugar só
    (`localizacoes-caminho-suave-AAAA-MM-DD.json`) e o mesmo arquivo vai
    para o compartilhar e para o download;
  - leitura da central aceita `itens` como mapa ou como lista, descarta
    item inválido (corredor fora de 1–13, módulo ≤ 0), assume metade
    “frente” quando ausente e trata central vazia/ausente sem quebrar;
  - parse da listinha de nomes em TSV (`GTIN<TAB>descrição`).
- Ação **“Remover dados de demonstração”** na aba Base: apaga produtos e
  localizações fictícios e os itens demo da fila, sem tocar nas
  localizações reais aprendidas; depois de removidos, não voltam.
- Busca opcional de `nomes-ean.tsv.gz` no próprio site: se o arquivo não
  estiver publicado (404) ou estiver offline, o app segue em silêncio e a
  importação manual na aba Base continua funcionando. A listinha `.gz`
  **não** faz parte deste pacote (é binária).
- Nenhum arquivo do pacote é binário: todos decodificam como UTF-8, sem
  bytes nulos — prontos para o push em snapshot de texto. Ícone só em SVG.
- Sem token, senha ou dado pessoal nos arquivos; GTINs de demonstração só
  existem dentro do `index.html`, marcados como “(demo)”.
- Smoke test servindo a pasta localmente: `/`, `index.html`,
  `manifest.webmanifest`, `service-worker.js`, `localizacoes.json`,
  `icons/icon.svg` e `README.md` respondem 200; `nomes-ean.tsv.gz`
  responde 404, como esperado nesta versão.

## Só o celular / GitHub Pages confirma

- Instalação do PWA (ícone na tela inicial, tela cheia) no Chrome do
  Android — o ícone é só SVG nesta versão, sem PNG 192/512.
- Câmera e leitura de código de barras (BarcodeDetector) no endereço HTTPS
  do Pages, incluindo permissão e foco em código real de prateleira.
- Primeira abertura online baixando app + lista central, e abertura
  seguinte em modo avião com o app e a última central guardados.
- Compartilhar o arquivo de localizações pelo Android (Web Share API) e o
  download como reserva, conferindo que o arquivo recebido não traz item
  de demonstração.
- Importação manual do `nomes-ean.tsv.gz` real (131.437 nomes) no aparelho
  e busca de nome por GTIN escaneado/digitado.
- Quando a listinha for publicada no repositório: carregamento automático
  do site e uso offline a partir da cópia guardada pelo service worker.
