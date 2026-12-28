# Caminho Suave v3 — relatório de verificação local

Preparado em 22/12/2026, **sem push**: a v3 está pronta localmente e a
publicação espera o ok explícito do mantenedor. A v2 (modo Levantar) já
está publicada no GitHub Pages (commit `e9a94a7`) e foi testada no celular
do mantenedor: scan funciona no Chrome (não no Firefox, que não tem o
leitor nativo), levantamento em casa exportou 5 localizações e 1 conflito
corretamente, e a importação manual da listinha carregou os 131.437 nomes
com o nome aparecendo na fila.

## O que muda na v3

Objetivo único: a listinha de nomes importada **fica guardada no aparelho**
e o app abre já nomeando, inclusive offline, sem reimportar a cada sessão
(na v2 ela valia só na sessão).

- Os nomes importados são persistidos em **IndexedDB** (banco
  `caminho-suave`, um registro com o texto TSV inteiro, ~7 MB — sem
  localStorage). Ao abrir, o app carrega do IndexedDB para o mapa em
  memória; a aba **Base** mostra quantos nomes estão guardados, quando
  foram importados e de onde vieram.
- Importar de novo **substitui** a listinha guardada. Arquivo inválido não
  derruba a listinha que já estava valendo.
- Botão **“Apagar a listinha guardada”** remove só os nomes, com
  confirmação — localizações aprendidas, fila e conflitos não são tocados.
- Se o IndexedDB estiver indisponível ou falhar (quota, modo privado),
  os nomes valem **só na sessão**, com aviso claro na aba Base (incluindo
  o erro) — nunca falha em silêncio nem trava o app.
- O app pede armazenamento persistente (`navigator.storage.persist`) após
  guardar, sem bloquear o fluxo se for negado; se negado, a aba Base avisa
  que o navegador pode limpar a cópia sob pressão de espaço.
- Nomes de demonstração continuam separados da listinha real, fora do
  IndexedDB e de qualquer exportação; a listinha guardada também não entra
  na exportação de localizações.
- A listinha **não vai aberta para o site** (decisão do mantenedor em
  22/12/2026): no repositório público vão só `nomes-ean.enc` (listinha
  cifrada, AES-256-GCM sobre o TSV gzipado, JSON com base64 ~2,2 MB) e
  `chave-equipe.json` (registro público: nome + senha remota + versão da
  chave, sem segredo). É **uma chave única para a equipe toda**, partida
  no espírito do mini certificado do Bipou: nome + senha local
  (arquivo-chave distribuído em mãos) + senha remota (registro publicado)
  recompõem a chave no aparelho. Quem gera e cifra é o mantenedor, no
  aparelho dele, com o segredo dele — segredo e arquivo-chave nunca
  passam pelo repositório nem pelo assistente. Formato e derivação estão
  documentados no README.
- Com o arquivo-chave importado na aba Base, o app busca o registro,
  baixa o `.enc`, decifra, descompacta e guarda os nomes no IndexedDB;
  atualização detectada por ETag/versão de chave, sem baixar à toa.
  Sem chave, com chave errada ou registro ausente, a listinha do site não
  abre e a aba Base avisa, sem travar. **Revogação** pelo registro
  (`"revogada": true`) impede baixar/decifrar lista nova na próxima
  atualização, mas **não apaga em silêncio** a cópia já guardada no
  aparelho. 404 ou offline nunca apaga a cópia guardada. A importação
  manual do `nomes-ean.tsv.gz` continua como reserva. A busca antiga de
  TSV aberto no site foi removida (não haverá TSV público).
- Versão visível **v3** no subtítulo e no rodapé (com a versão da lista
  central quando conhecida); cache do service worker
  `caminho-suave-v3`, sem apagar dados locais nem forçar reload.

## Verificado aqui

- Sintaxe do JavaScript inline do `index.html` e do `service-worker.js`
  (`node --check`), sem erros.
- `manifest.webmanifest` e `localizacoes.json` são JSON válido.
- Lógica da persistência exercitada em Node, executando o próprio script
  do `index.html` com stubs de DOM/localStorage e um **fake de IndexedDB**
  compartilhado entre “aberturas” simuladas do app:
  - **guardar → recarregar**: importar a listinha real, fechar e reabrir
    (nova execução do script sobre o mesmo IndexedDB) abre já nomeando,
    com status mostrando quantidade e data da importação;
  - **substituir**: importar outra listinha troca a guardada (nome antigo
    some, novo aparece, inclusive após reabrir);
  - **apagar**: remove os nomes da sessão e do IndexedDB sem tocar em
    localizações aprendidas, fila ou conflitos (localStorage conferido
    byte a byte antes/depois), e não volta ao reabrir;
  - **IndexedDB indisponível**: aviso na abertura, importação nomeia na
    sessão com aviso de que não persistiu;
  - **falha de quota ao gravar**: degrada para sessão com o erro nomeado
    na tela, sem travar;
  - **site cifrado** (chave demo descartável, listinha real cifrada só no
    teste, nada disso no pacote): sem chave nenhum nome abre; importar o
    arquivo-chave baixa o `.enc`, decifra e guarda os 131.437 nomes
    (GTIN `7899674036230` → DomLine Proinset); mesmo ETag não baixa de
    novo; reabrir offline nomeia do guardado; chave errada falha com
    aviso e preserva a cópia; registro revogado bloqueia sem baixar o
    `.enc` e sem apagar a guardada (inclusive em aparelho novo, onde
    nada abre); 404 do registro/`.enc` preserva a guardada e avisa;
    importação manual continua importando e persistindo;
  - **demonstração/exportação**: nome demo continua separado e a
    exportação de localizações contém só o item real, sem a listinha.
- Parse do arquivo real `nomes-ean.tsv.gz`: **131.437 nomes** e o GTIN
  `7899674036230` resolve para o DomLine Proinset 350 ml.
- Nenhum arquivo do pacote é binário: todos decodificam como UTF-8, sem
  bytes nulos — prontos para o push em snapshot de texto. Ícone só em SVG.
- Smoke test servindo a pasta localmente: `/`, `index.html`,
  `manifest.webmanifest`, `service-worker.js`, `localizacoes.json`,
  `icons/icon.svg`, `README.md` e `RELATORIO-TESTES.md` respondem 200;
  `nomes-ean.enc` e `chave-equipe.json` respondem 404, como esperado
  nesta versão (só entram no repositório quando o mantenedor gerar a
  chave e mandar os dois arquivos públicos para publicação — o pacote
  **não** contém `.enc` nem registro reais, nem chave alguma).
- A ferramenta do mantenedor (`gerador-chave-equipe.html`, fora do
  repositório) carrega a listinha, gera a chave (ou usa backup anterior
  para recifrar com a mesma chave, ou gera chave nova para rotação),
  faz uma **autoverificação de ida e volta** em memória (decifra o
  `.enc` recém-gerado com as partes da chave, confere a contagem de
  nomes e mostra um GTIN de amostra) e só então libera os downloads:
  `.enc` + registro para publicar, arquivo-chave para a equipe e backup
  do segredo só para o mantenedor.

## Só o celular confirma

- Persistência real entre aberturas no Chrome do Moto G9: importar a
  listinha, fechar o app de verdade, reabrir (inclusive em **modo avião**)
  e conferir nome no bip sem reimportar.
- Quota e comportamento do IndexedDB no aparelho (os ~7 MB de texto) e se
  o armazenamento persistente é concedido.
- Que a atualização v2 → v3 pelo Pages chega sem apagar localizações,
  fila, conflitos nem a listinha guardada, e sem reload forçado no meio
  do uso.
- WebCrypto real no Chrome do celular: gerar a chave no gerador,
  autoverificação de ida e volta, importar o arquivo-chave no app,
  decifrar a listinha do site e nomear em modo avião. Quem tem a chave
  válida pode extrair os nomes do próprio aparelho — a cifra protege a
  lista no repositório público, não contra a própria equipe.
- Câmera/leitura, instalação do PWA e compartilhar do Android continuam
  como na v2 (já testados em parte pelo mantenedor).

## V4: carrinhos configuráveis e bilhete de carrinho (preparada local, 28/12/2026)

- **Carrinhos**: quantidade 1–13 com redistribuição equilibrada e ajuste
  por chips de corredor (tocar move o corredor; tocar no dono deixa sem
  carrinho). Validação avisa corredor sem carrinho/duplicado e carrinho
  vazio; triagem mostra `SEM CARRINHO` em vez de chutar. Configuração
  guardada no aparelho; sem configuração, padrão A: 1–4 · B: 5–8 · C: 9–13.
- **Bilhete**: GTIN + quantidade + localização, sem nome. Link/QR levam
  forma binária compacta em base64url no fragmento `#carrinho=` (versão,
  letra do carrinho, data/hora, itens, CRC-16); arquivo leva o mesmo
  conteúdo em JSON legível. Importação sempre com confirmação
  (substituir/somar), rejeita lixo/versão desconhecida/CRC errado sem
  importar metade. Localizações do bilhete ficam separadas das
  aprendidas e fora da exportação.
- **Tamanhos medidos** (link completo, QR nível M): 10 itens → link de
  213 caracteres, QR versão 10 (57 módulos); 30 itens → 506 caracteres,
  versão 18 (89 módulos); 60 itens → 946 caracteres, versão 25
  (117 módulos). Acima da versão 27 o app não mostra QR (denso demais
  para a tela) e orienta link/arquivo.
- **QR Code**: codificador próprio em JS puro (modo byte, correção M,
  versões 1–40, máscara por penalidade ISO). Validado decodificando com
  leitor independente (OpenCV) os QRs de 1/10/30/60/100 itens em escala
  generosa — todos lidos e conferindo com o link. Em simulação apertada
  (3 px por módulo) o leitor de teste falhou nos 60 itens; por isso QR
  denso (versão ≥ 23) avisa na tela para aproximar devagar e subir o
  brilho, e link/arquivo são a reserva.
- **Testes**: 35 verificações de lógica em Node extraindo o bloco puro do
  `index.html` (carrinhos/validação, bilhete ida e volta, rejeições,
  substituir/somar, capacidades QR) + 19 de DOM com jsdom carregando o
  app real (configurar, enviar link/QR/arquivo, importar somando e
  substituindo, demo fora do bilhete, persistência da configuração) +
  sintaxe JS/service worker + smoke test HTTP da pasta (200 nas rotas).
- **Só o aparelho confirma**: ler o QR da tela de um celular com a câmera
  de outro (principalmente carrinho grande), compartilhar link/arquivo
  pelo WhatsApp de verdade, abrir o link com o app instalado e a
  atualização v3.1 → v4 pelo Pages sem perder fila/listinha/configuração.
