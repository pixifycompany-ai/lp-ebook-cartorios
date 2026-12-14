# LP — E-book "Colaboradores de Cartórios" · R3 Educação

> Passando o projeto para frente? Comece pelo **[HANDOFF.md](HANDOFF.md)** —
> acessos, status verificado, pendências e o que quebra com o quê.

Landing page de captura (lead magnet) para o e-book gratuito **Colaboradores de Cartórios: um dos principais pilares para a excelência**.

**Domínio:** https://lp.r3educacao.com.br

---

## Estrutura

```
index.html              página única
assets/css/style.css    estilos (glassmorphism, motion, responsivo)
assets/js/main.js       animações, máscara de telefone, webhook, cookies, modais
assets/img/             logo, pattern, capa e páginas do e-book
CNAME                   domínio personalizado do GitHub Pages
robots.txt / sitemap.xml
.nojekyll               evita o processamento Jekyll no GitHub Pages
```

O PDF do e-book **não** fica no repositório (está no `.gitignore`): ele é entregue
pelo Google Drive apenas após o preenchimento do formulário.

---

## Integração com o webhook (n8n)

Ao enviar o formulário, a página faz `POST` para:

```
https://automacaowebhook.pixify.company/webhook/0eba10a0-5736-497e-b48d-dbff94e51618
```

Campos enviados:

| campo | exemplo |
|---|---|
| `nome` | Maria Silva |
| `telefone` | (11) 98765-4321 |
| `telefone_e164` | +5511987654321 |
| `email` | maria@exemplo.com |
| `consentimento_lgpd` | true |
| `consentimento_cookies` | all / essential / nao_definido |
| `produto` | E-book Colaboradores de Cartorios |
| `origem` | lp.r3educacao.com.br |
| `pagina`, `referrer`, `enviado_em`, `user_agent` | — |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid`, `fbclid` | quando presentes na URL |

### Configuração necessária no n8n

1. **Ativar o workflow.** Hoje a URL de produção responde
   `404 – webhook not registered`, ou seja, nenhum lead é gravado.
2. **Liberar CORS** no nó *Webhook* → opção **Allowed Origins (CORS)** →
   `https://lp.r3educacao.com.br`.
   Sem isso o navegador bloqueia o envio em JSON e a página cai no plano B
   (`application/x-www-form-urlencoded`), que funciona mas não permite confirmar
   a gravação — se o workflow estiver fora do ar, o lead se perde em silêncio.

O envio tem três tentativas em cascata: JSON com CORS → form-urlencoded sem
preflight → `navigator.sendBeacon`.

---

## Fluxo do n8n

`n8n/fluxo-leads-ebook.json` — importe em **n8n → Workflows → Import from File**.

```
Webhook LP (POST) → Organizar dados → Dados válidos? → Colunas da planilha
                                            │                    ↓
                                            │          Google Sheets (append) → Responder 200
                                            └─ inválido → Responder 400
```

Depois de importar:

1. **Google Sheets — gravar lead**: selecionar a credencial, colar o **ID da planilha**
   no lugar de `COLE_AQUI_O_ID_DA_PLANILHA` e conferir o nome da aba (`Leads`).
2. Ativar o workflow.

A primeira linha da aba precisa ter exatamente estes cabeçalhos (o append usa
*Map Automatically*):

```
Data/Hora | Nome | Primeiro Nome | E-mail | Telefone | Telefone E164 | DDD | WhatsApp |
Produto | Origem | Canal | UTM Source | UTM Medium | UTM Campaign | UTM Content |
UTM Term | Referrer | Dispositivo | Consentimento LGPD | Consentimento Cookies
```

O nó *Organizar dados* aceita o payload em JSON ou form-urlencoded, normaliza o nome,
valida e-mail e telefone, monta `+55…` e o link do WhatsApp, carimba a data/hora de
Brasília e deduz o canal (UTM → gclid → fbclid → referrer → direto). Lead incompleto
não entra na planilha: volta 400 dizendo qual campo falhou.

---

## Entrega do e-book

Após o envio, abre um modal com o link direto do Google Drive:

```
https://drive.usercontent.google.com/download?id=1rBPDQkV7IhmjR3LSqlpyYWI6TfquzI2P&export=download
```

O arquivo precisa continuar compartilhado como **"Qualquer pessoa com o link"**.

---

## Publicação (GitHub Pages)

1. Criar o repositório e enviar os arquivos:

   ```bash
   git init && git add . && git commit -m "LP e-book Colaboradores de Cartórios"
   git branch -M main
   git remote add origin git@github.com:<usuario>/<repo>.git
   git push -u origin main
   ```

2. No GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `root`**.

3. Em **Custom domain**, informar `lp.r3educacao.com.br` e marcar **Enforce HTTPS**
   (o arquivo `CNAME` já está no repositório).

4. No DNS de `r3educacao.com.br`, criar o registro:

   ```
   CNAME   lp   <usuario>.github.io.
   ```

   A propagação e a emissão do certificado levam de alguns minutos a algumas horas.

---

## Desenvolvimento local

```bash
python3 .claude/serve.py
```

Abre em `http://127.0.0.1:4321`.
