"""Gera um HTML autocontido (tudo em data URI) para o preview de aprovacao."""
import base64, io, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
FONTS = sys.argv[1] if len(sys.argv) > 1 else '.claude/fonts'
OUT   = sys.argv[2] if len(sys.argv) > 2 else 'preview-lp-r3.html'

html = io.open('index.html', encoding='utf-8').read()
css  = io.open('assets/css/style.css', encoding='utf-8').read()
js   = io.open('assets/js/main.js', encoding='utf-8').read()

def datauri(path, mime):
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())

for f in os.listdir('assets/img'):
    key = 'assets/img/' + f
    uri = datauri(key, 'image/png')
    html = html.replace('"%s"' % key, '"%s"' % uri)
    css  = css.replace('"../img/%s"' % f, '"%s"' % uri)

RANGES = {
  'pjs-latinext.woff2': "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
  'pjs-latin.woff2':    "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
}
faces = ''
for name, rng in RANGES.items():
    faces += ("@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:300 800;"
              "font-display:swap;src:url(%s) format('woff2');unicode-range:%s;}\n"
              % (datauri(os.path.join(FONTS, name), 'font/woff2'), rng))

# build de aprovacao: o CSP do artifact bloqueia hosts externos, entao nao chama o webhook
js = js.replace("(function () {\n  'use strict';",
                "(function () {\n  'use strict';\n\n  var PREVIEW = true; // build de aprovacao: nao envia para o webhook")
js = js.replace("    const ok = await send(payload);", "    const ok = PREVIEW ? true : await send(payload);")

html = re.sub(r'<link rel="preconnect".*?<link rel="stylesheet" href="assets/css/style\.css">',
              '<style>\n%s\n%s\n</style>' % (faces, css), html, flags=re.S)
html = html.replace('<script src="assets/js/main.js" defer></script>', '<script>\n%s\n</script>' % js)
html = html.replace('<link rel="icon" href="assets/img/favicon.png" type="image/png">', '')
html = re.sub(r'<title>[^<]*</title>', '<title>LP Colaboradores de Cartórios</title>', html, count=1)

html = re.sub(r'^.*?<head>', '', html, flags=re.S)
html = html.replace('</head>\n<body>', '').replace('</body>\n</html>', '').strip()

io.open(OUT, 'w', encoding='utf-8').write(html)
print(OUT, round(os.path.getsize(OUT) / 1024 / 1024, 2), 'MB')
