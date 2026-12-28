# Caminho Suave

App de celular para a devolução de mercadorias abandonadas no fim do
expediente: escaneia o código de barras de cada item recolhido e ele entra
numa fila que já indica o destino — **corredor, metade, lado e módulo** —
com botão **“Devolvido”** para tirar da lista.

- **Triagem**: ao separar os carrinhos, o app mostra em letras grandes para
  qual carrinho o item vai. Os carrinhos são **configuráveis** na aba Base
  (quantidade de hoje e corredores de cada um, tocando nos números 1–13;
  mudar a quantidade redistribui de forma equilibrada). Sem configuração,
  vale o padrão A: 1–4 · B: 5–8 · C: 9–13.
- **Enviar a lista do carrinho**: quem fez a triagem passa a lista de um
  carrinho para o operador da devolução por **link** (WhatsApp; a lista vai
  codificada no fragmento da URL, sem passar por servidor), por **QR Code**
  gerado na tela (codificador próprio, sem biblioteca) ou por **arquivo**
  JSON. O bilhete leva GTIN, quantidade e localização — sem nome, que a
  listinha do aparelho receptor resolve. Quem recebe confirma antes de
  importar (substituir a fila ou somar a ela); as localizações do bilhete
  ficam guardadas separadas e não entram na exportação de aprendidas.
- **Levantar**: escolher corredor, metade, lado e módulo uma vez e bipar
  todos os produtos diferentes daquele módulo, montando o mapa de
  localização de propósito (câmera contínua, contador do módulo, conflito
  para revisão sem sobrescrever o mapa, desfazer).
- **Devolução**: o roteiro do carrinho já vem ordenado pelo caminho
  (percurso em “cobra”, corredor a corredor), mesmo que o carrinho venha
  misturado. Duplicados agrupam com quantidade.
- **Cadastro oportunista**: produto sem localização conhecida pede
  corredor/metade/lado/módulo em poucos toques e o aparelho aprende — sem
  precisar mapear a loja inteira antes.
- **PWA offline**: hospedado em HTTPS (necessário para a câmera no Chrome
  do Android), instala com ícone na tela inicial e, depois da primeira
  carga, funciona sem internet. Sem backend e sem sincronização automática:
  as localizações aprendidas são exportadas em arquivo datado (compartilhar
  do Android, com download como reserva) para curadoria manual.
- **Lista central** em `localizacoes.json`, somente leitura, publicada junto
  da página. Localização aprendida no aparelho prevalece sobre a central;
  offline, vale a última cópia guardada. Começa vazia (versão 1).
- **Produtos de demonstração** vêm marcados como “(demo)”, nunca entram na
  exportação e podem ser removidos na aba Base.

## Convenções da loja

- São **13 corredores**, numerados da **direita para a esquerda** olhando
  dos caixas para a área fria: o corredor **1 (Bebidas) fica na direita** e
  o **13** (açúcar, feijão, arroz, farinha de trigo) **na esquerda**.
- Cada corredor começa perto dos caixas e vai até a área fria, dividido ao
  meio por um corredor transversal: metade da **frente** (lado dos caixas) e
  metade do **fundo** (lado da área fria).
- **Lado** (esquerda/direita) é sempre na perspectiva de quem olha dos
  caixas para a área fria.
- **Módulos** contam dos caixas em direção à área fria e **recomeçam depois
  do transversal**: na frente, o módulo 1 é o mais perto dos caixas; no
  fundo, o módulo 1 é o primeiro depois do transversal.
- Exemplo de endereço: **“corredor 4, frente, esquerda, módulo 4”**.
- Perecíveis ficam fora do escopo: são separados à parte, numa área própria.

## Arquivos

| Arquivo | Papel |
|---|---|
| `index.html` | O app inteiro (HTML/CSS/JavaScript, sem biblioteca externa). |
| `localizacoes.json` | Lista central curada de localizações. Começa vazia. |
| `nomes-ean.enc` | Listinha de nomes **cifrada** (quando publicada pelo mantenedor). Sem a chave da equipe, é só ruído. |
| `chave-equipe.json` | Registro público da chave da equipe (nome + senha remota + versão). Sem segredo. |
| `manifest.webmanifest` | Manifesto do PWA instalável (pt-BR). |
| `service-worker.js` | Cache versionado (`caminho-suave-v4`), network-first com fallback offline. A troca de cache nunca apaga dados do aparelho nem força reload. |
| `icons/icon.svg` | Ícone do app (SVG). |
| `RELATORIO-TESTES.md` | O que foi verificado localmente e o que só o celular/Pages confirma. |

Formato da lista central:

```json
{ "versao": 1, "atualizadoEm": "2026-12-19T13:39:00-03:00", "itens": {} }
```

Cada item de `itens` é indexado pelo GTIN:
`{"corr": 4, "metade": "frente", "lado": "E", "mod": 4}`
(`lado`: `E` esquerda, `D` direita). A exportação do aparelho usa o mesmo
formato de itens, num arquivo `localizacoes-caminho-suave-AAAA-MM-DD.json`.

## Publicar no GitHub Pages

1. Enviar estes arquivos para a branch `main` do repositório.
2. No GitHub: **Settings → Pages → Build and deployment → Source:
   “Deploy from a branch”**, branch `main`, pasta `/ (root)`, e salvar.
3. Aguardar a publicação e abrir o endereço
   `https://badwolf3001.github.io/caminho-suave/` no celular.
4. No Chrome do Android, usar **“Adicionar à tela inicial” / “Instalar app”**
   para o ícone e a tela cheia; a câmera só abre nesse endereço HTTPS.

## A listinha de nomes (cifrada, com chave única da equipe)

O nome do produto vem da base de EANs do mantenedor (só GTIN + descrição,
131.437 nomes, ~7 MB de texto). Por decisão do mantenedor, essa listinha
**não é pública**: ela nunca vai aberta para este repositório. No site vão
só dois arquivos:

- `nomes-ean.enc` — a listinha **cifrada** (JSON em texto, dados em
  base64, ~2,3 MB). Quem baixar sem a chave só vê ruído.
- `chave-equipe.json` — o **registro público** da chave: nome da equipe,
  senha remota e versão da chave. A senha remota é pública e **não é
  segredo**; quem protege é a senha local, que só existe no
  **arquivo-chave da equipe**, distribuído em mãos a quem vai usar o app.

É **uma chave única para a equipe toda** (não certificado por pessoa), no
espírito do mini certificado do Bipou: a chave de decifração só se
recompõe com as três partes juntas — **nome + senha local (arquivo-chave)
+ senha remota (registro publicado)**. Quem gera e cifra é o mantenedor,
no aparelho dele, com o segredo dele (ferramenta
`gerador-chave-equipe.html`, fora deste repositório); o segredo e o
arquivo-chave nunca passam pelo repositório nem pelo assistente.

No aparelho, o fluxo é: importar o arquivo-chave uma vez na aba **Base** →
o app busca o registro, baixa o `.enc`, decifra, descompacta e guarda os
nomes no **IndexedDB** → depois abre já nomeando, inclusive offline.
Atualizações da listinha cifrada são detectadas por ETag/versão de chave,
sem baixar os ~2,3 MB à toa; offline, vale a cópia guardada, em silêncio.

Sem arquivo-chave, com chave errada ou com o registro ausente, a listinha
do site não abre e a aba Base avisa — sem travar o app (os produtos
aparecem só pelo código). **Revogação**: publicar o registro com
`"revogada": true` faz os aparelhos pararem de baixar/decifrar listinha
nova na próxima atualização; a cópia já decifrada e guardada em cada
aparelho **não é apagada em silêncio** (apagar é o botão “Apagar a
listinha guardada”). Trocar a chave (rotação) é recifrar com chave nova,
versão seguinte, e redistribuir o arquivo-chave; a chave antiga não abre
a listinha nova.

**Reserva manual**: importar o `nomes-ean.tsv.gz` em mãos na aba Base
continua funcionando e também fica guardado no aparelho. Importar de novo
substitui a cópia guardada; arquivo inválido não derruba a que já valia.
Se o navegador não deixar guardar (quota, modo privado), o app avisa na
tela e os nomes valem só naquela sessão.

Limite honesto: a cifra protege a listinha **no repositório público**, não
contra quem tem a chave válida e quer extrair os nomes do próprio
aparelho.

### Formato dos arquivos da chave (sem segredos)

Derivação, a partir do segredo de 32 bytes que só o mantenedor tem
(guardado no backup dele, fora daqui):

```text
K (chave AES-256 da listinha)
  = HMAC-SHA256(segredo, "caminho-suave:chave-lista:" + nome + ":" + versaoChave)
senhaRemota (pública, no registro)
  = base64(HMAC-SHA256(segredo, "caminho-suave:senha-remota:" + nome + ":" + versaoChave))
senhaLocal (só no arquivo-chave)
  = base64(K XOR SHA-256("caminho-suave:local:" + nome + "\n" + senhaRemota))
```

No aparelho, `K` é recomposta como
`senhaLocal XOR SHA-256("caminho-suave:local:" + nome + "\n" + senhaRemota)`.

`nomes-ean.enc` (JSON, texto): AES-256-GCM sobre os bytes do
`nomes-ean.tsv.gz` (o gzip vai **dentro** da cifra), IV aleatório de
12 bytes a cada cifragem, dados associados (AAD)
`"caminho-suave|" + nome + "|" + versaoChave`:

```json
{ "formato": "nomes-ean-enc", "versao": 1, "algoritmo": "AES-256-GCM",
  "compressao": "gzip", "nome": "equipe-caminho-suave", "versaoChave": 1,
  "nomes": 131437, "geradoEm": "…", "iv": "<base64>", "dados": "<base64>" }
```

`chave-equipe.json` (registro público, publicado junto da página):

```json
{ "formato": "chave-equipe-caminho-suave", "versao": 1,
  "nome": "equipe-caminho-suave", "senhaRemota": "<base64>",
  "versaoChave": 1, "revogada": false, "atualizadoEm": "…" }
```

Arquivo-chave da equipe (distribuído em mãos, **nunca** publicado):

```json
{ "formato": "arquivo-chave-equipe-caminho-suave", "versao": 1,
  "nome": "equipe-caminho-suave", "senhaLocal": "<base64>",
  "versaoChave": 1 }
```

Backup do segredo (só do mantenedor, **nunca** publicado nem compartilhado):

```json
{ "formato": "backup-segredo-caminho-suave", "versao": 1,
  "nome": "equipe-caminho-suave", "segredo": "<base64>", "versaoChave": 1 }
```

## Governança

Leitura para quem conhece o link; escrita e curadoria somente do mantenedor.
Nada de senha local, segredo, token ou dado pessoal neste repositório — a
única “senha” publicada é a remota, que por desenho não é segredo.
