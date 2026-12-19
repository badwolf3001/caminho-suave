# Caminho Suave

App de celular para a devolução de mercadorias abandonadas no fim do
expediente: escaneia o código de barras de cada item recolhido e ele entra
numa fila que já indica o destino — **corredor, metade, lado e módulo** —
com botão **“Devolvido”** para tirar da lista.

- **Triagem**: ao separar os carrinhos, o app mostra em letras grandes para
  qual carrinho o item vai (faixas de corredores).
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
| `manifest.webmanifest` | Manifesto do PWA instalável (pt-BR). |
| `service-worker.js` | Cache versionado (`caminho-suave-v1`), network-first com fallback offline. |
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

## A listinha de nomes

O nome do produto vem da base de EANs do mantenedor (só GTIN + descrição),
no arquivo `nomes-ean.tsv.gz` (~1,7 MB, 131.437 nomes). Ele **não** está
neste pacote inicial. Dois caminhos:

- **Hoje**: na aba **Base** do app, importar o `nomes-ean.tsv.gz` do
  aparelho; os nomes valem para aquela sessão.
- **Depois**: se o arquivo for enviado ao repositório (ele é binário, então
  precisa de um envio que aceite binários), o app passa a carregá-lo
  sozinho do próprio site, e o service worker guarda a cópia para uso
  offline. Se o arquivo não estiver lá, o app segue normalmente, sem erro.

## Governança

Leitura para quem conhece o link; escrita e curadoria somente do mantenedor.
Nada de senha, token ou dado pessoal neste repositório.
