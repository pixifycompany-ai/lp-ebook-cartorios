# Handoff — LP E-book "Colaboradores de Cartórios" (R3 Educação)

Documento de passagem do projeto. Escrito em 14/12/2026, com todos os itens
verificados ao vivo na data (resultados na seção *Status verificado*).

---

## 1. O que é

Landing page de captura de leads que entrega gratuitamente o e-book
**"Colaboradores de Cartórios: um dos principais pilares para a excelência"**,
da R3 Educação. O visitante preenche nome, telefone e e-mail; os dados vão para
um webhook do n8n, que organiza e grava numa planilha do Google Sheets; em
seguida abre um pop-up com o link de download do PDF.

| | |
|---|---|
| **Site** | https://lp.r3educacao.com.br |
| **Repositório** | https://github.com/pixifycompany-ai/lp-ebook-cartorios (público) |
| **Hospedagem** | GitHub Pages — branch `main`, pasta raiz |
| **Domínio** | registrado na Hostinger, DNS na Hostinger |
| **Pasta local** | `/Volumes/SSD EXT/02. CLAUDE CODE/R3 EDITORA - LP` |
| **Webhook** | `https://automacaowebhook.pixify.company/webhook/0eba10a0-5736-497e-b48d-dbff94e51618` |
| **PDF** | Google Drive, id `1rBPDQkV7IhmjR3LSqlpyYWI6TfquzI2P` |

Site estático puro: HTML, CSS e JavaScript sem framework, sem build e sem
dependências. Editar o arquivo e dar push já publica.

---

## 2. Mapa dos arquivos

```
index.html                     a página inteira (hero, objeções, 9 capítulos,
                               números, formulário, FAQ, rodapé, 2 modais,
                               banner de cookies)
assets/css/style.css           todo o estilo e as animações
assets/js/main.js              animações, máscara de telefone, validação,
                               envio ao webhook, cookies, modais
assets/img/cover.png           capa do e-book (página 1 do PDF renderizada)
assets/img/logo-mark.png       logo oficial — cópia byte a byte de LOGO_OFICIAL.png
assets/img/favicon.png         idem
assets/img/pattern.png         padrão geométrico da marca (faixa do rodapé)
CNAME                          lp.r3educacao.com.br — o GitHub Pages lê daqui
.nojekyll                      impede o Jekyll de processar o site
robots.txt / sitemap.xml       SEO
n8n/fluxo-leads-ebook.json     fluxo do n8n pronto para importar
README.md                      documentação técnica
.claude/serve.py               servidor local de desenvolvimento
.claude/build-preview.py       gera um HTML autocontido para preview/aprovação
.claude/fonts/                 Plus Jakarta Sans .woff2 (só para o build de preview)
```

**Fontes originais na raiz** (`LOGO_OFICIAL.png`, `pattern.svg`,
`logo_fundobranco.svg`) ficam versionadas. O **PDF do e-book** e o print de
referência estão no `.gitignore` de propósito: se fossem para o repositório,
ficariam acessíveis em `lp.r3educacao.com.br/<arquivo>.pdf` e qualquer pessoa
baixaria o material sem preencher o formulário.

---

## 3. Como o lead flui

```
formulário na LP
   │  POST JSON (CORS liberado p/ lp.r3educacao.com.br)
   ▼
n8n — nó "Webhook LP"
   ▼
"Organizar dados"  (normaliza nome, valida e-mail/telefone, monta +55,
   │                link do WhatsApp, data de Brasília, deduz o canal)
   ▼
"Dados válidos?" ─── não ──▶ "Responder 400"  (diz qual campo falhou)
   │ sim
   ▼
"Colunas da planilha" ──▶ Google Sheets (append) ──▶ "Responder 200"
                                                         │
                                                         ▼
                                          a LP abre o pop-up de download
```

### Envio em cascata (`assets/js/main.js`, função `send`)

1. `fetch` POST com `application/json` — caminho normal, permite **confirmar** a
   gravação pela resposta do n8n.
2. Se o CORS bloquear: POST `no-cors` com `x-www-form-urlencoded` (não dispara
   preflight). Entrega, mas a resposta é opaca — não dá para saber se gravou.
3. `navigator.sendBeacon` como último recurso.

O nó *Organizar dados* aceita os três formatos, então qualquer um dos caminhos
grava corretamente.

**Consequência importante:** se o workflow do n8n for desativado, o caminho 2
ainda "dá certo" do ponto de vista do navegador e o pop-up abre normalmente —
os leads se perdem **em silêncio**. Vale conferir a planilha de tempos em tempos.

### Campos gravados na planilha

A primeira linha da aba `Leads` precisa ter exatamente estes cabeçalhos
(o append usa *Map Automatically*):

```
Data/Hora · Nome · Primeiro Nome · E-mail · Telefone · Telefone E164 · DDD ·
WhatsApp · Produto · Origem · Canal · UTM Source · UTM Medium · UTM Campaign ·
UTM Content · UTM Term · Referrer · Dispositivo · Consentimento LGPD ·
Consentimento Cookies
```

`Canal` é deduzido em cascata: `utm_source` → `gclid` (google-ads) →
`fbclid` (meta-ads) → domínio do referrer → `direto`.

---

## 4. Acesso e credenciais

Nada de segredo está no repositório. O que existe vive na máquina:

| O quê | Onde | Observação |
|---|---|---|
| Chave privada de deploy | `~/.ssh/r3_lp_deploy` | só empurra para este repositório |
| Alias SSH | `~/.ssh/config`, host `github-r3lp` | o remote `origin` usa esse alias |
| Deploy key pública | GitHub → repo → Settings → Deploy keys | com *Allow write access* |

**Em outra máquina o push não funciona.** Gere uma chave nova
(`ssh-keygen -t ed25519 -f ~/.ssh/r3_lp_deploy -N ""`), replique o bloco do
`~/.ssh/config` e cadastre a pública em Settings → Deploy keys. Ou troque o
remote para HTTPS e autentique com a conta.

Para revogar o acesso: apagar a deploy key no GitHub.

Credenciais do **Google Sheets** e do **n8n** ficam dentro do n8n, na conta da
Pixify. Não passam pelo site nem pelo repositório.

---

## 5. Rotina de trabalho

### Rodar local

```bash
cd "/Volumes/SSD EXT/02. CLAUDE CODE/R3 EDITORA - LP" && python3 .claude/serve.py
```

Abre em `http://127.0.0.1:4321`. Serve com `Cache-Control: no-store`, então
recarregar já pega as alterações.

Para depurar o envio ao webhook, use `http://127.0.0.1:4321/?debug=1`: o console
do navegador mostra qual tentativa rodou e com que status
(`[webhook] json -> 200`, `[webhook] json bloqueado pelo CORS`, etc.).

### Publicar

```bash
git add -A && git commit -m "descrição" && git push
```

O GitHub Pages republica sozinho em ~1 minuto.

### Gerar um preview para aprovação

```bash
python3 .claude/build-preview.py .claude/fonts /tmp/preview-lp-r3.html
```

Produz um HTML único com CSS, JS, imagens e fontes embutidos em data URI —
serve para mandar por e-mail ou publicar como artifact. **Nesse build o envio ao
webhook vem desligado** (`PREVIEW = true`): é só para aprovar design, não para
testar a integração.

---

## 6. Decisões de projeto que não são óbvias

- **Glassmorphism sem borda.** Os cartões usam `backdrop-filter: blur() saturate()`
  mais um `inset 0 1px 0` de luz no topo — nenhum `border`. Foi pedido explícito.
- **Linhas de título com gradiente** (`.blur-line.grad`) animam **inteiras**, não
  palavra por palavra. `background-clip: text` no pai não compõe com `filter`
  e `will-change` nos filhos: o texto some. Há um bloco no fim do `style.css`
  zerando `will-change` nessas palavras — não remova.
- **Logo.** `assets/img/logo-mark.png` é cópia exata de `LOGO_OFICIAL.png`, sem
  recorte. O arquivo já traz margem própria; recortar essa margem faz o
  arredondamento do container cortar os cantos das formas. O respiro visual vem
  do `padding: 4px` no CSS, não de edição da imagem.
- **Nav no mobile.** Abaixo de 920px o menu some e o `.nav__inner` passa a
  `justify-content: space-between` — é o que mantém o botão na direita.
- **Download do PDF.** O botão principal usa a URL de download direto
  (`drive.usercontent.google.com/download?id=…&export=download`); abaixo há um
  link alternativo para a visualização no Drive. O arquivo precisa continuar
  compartilhado como *"Qualquer pessoa com o link"*.
- **Fontes.** A página em produção carrega Plus Jakarta Sans do Google Fonts.
  Os `.woff2` em `.claude/fonts/` existem só para o build de preview, que roda
  sob um CSP que bloqueia hosts externos.

---

## 7. Status verificado em 14/12/2026

| Item | Resultado |
|---|---|
| `https://lp.r3educacao.com.br` | **200**, TLS válido |
| Certificado | `CN=lp.r3educacao.com.br`, válido até **16/01/2027** (renova sozinho) |
| DNS | `lp.r3educacao.com.br → pixifycompany-ai.github.io` |
| Webhook, POST JSON | **200** `{"ok":true,"mensagem":"Lead registrado com sucesso"}` |
| Preflight CORS (OPTIONS) | **204** — liberado corretamente |
| Link do Drive | **200**, 17.777.003 bytes |
| PDF via domínio público | **404** — segue atrás do formulário, como projetado |
| Árvore local | limpa, em sincronia com `origin/main` (8 commits) |
| Deploy key | autentica normalmente |

O fluxo do n8n está **ativo e gravando** — a resposta `{"ok":true,...}` vem do
nó "Responder 200" do fluxo importado.

---

## 8. Pendências

1. **Apagar a linha de teste da planilha.** A verificação acima gravou um lead
   `TESTE HANDOFF (ignorar)` / `teste-handoff@r3.test` em 14/12/2026.
   Podem existir outros de agosto: `TESTE INTEGRACAO`, `TESTE FORM`, `TESTE GET`,
   `Maria Teste`.
2. **Capa do e-book ainda diz "R3 EDUCACIONAL".** A marca foi renomeada para
   *R3 Educação* em toda a página, mas a capa (`assets/img/cover.png`) é a
   página 1 do PDF renderizada, e a última página do e-book traz o nome antigo.
   Para corrigir é preciso atualizar o PDF e regerar a imagem.
3. **Sem deduplicação de leads.** A mesma pessoa baixando duas vezes gera duas
   linhas. Se incomodar, dá para inserir um passo no n8n que procura o e-mail
   antes e atualiza em vez de acrescentar.
4. **Sem analytics.** Não há GA4, Meta Pixel nem GTM na página. Se for rodar
   tráfego pago, vale instalar antes — a LP já captura e repassa
   `utm_*`, `gclid` e `fbclid` para a planilha.

---

## 9. Problemas prováveis e onde olhar

| Sintoma | Causa provável |
|---|---|
| Formulário abre o pop-up mas nada chega na planilha | workflow do n8n desativado, ou credencial do Google Sheets expirada. Teste com `?debug=1` e veja se dá `json -> 200` |
| Console acusa erro de CORS | opção **Allowed Origins (CORS)** do nó Webhook perdeu `https://lp.r3educacao.com.br` |
| Lead cai na planilha com colunas vazias ou trocadas | cabeçalhos da aba `Leads` foram renomeados — o append é *Map Automatically* e casa pelo nome exato |
| Site fora do ar depois de um push | veja Actions no GitHub; quase sempre é o `CNAME` ou o `.nojekyll` removidos por engano |
| Download não abre | o arquivo no Drive saiu de *"Qualquer pessoa com o link"* |
| `git push` recusado | deploy key apagada, ou você está em outra máquina (ver seção 4) |
