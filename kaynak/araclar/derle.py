#!/usr/bin/env python3
"""Web uygulamasını derler.

Kullanım:  python3 kaynak/araclar/derle.py

kaynak/web/sablon.html içine stil/*.css ve js/*.js dosyalarını ad sırasıyla
yerleştirir, fontları ve QR kütüphanelerini gömer, sürümü kaynak/surum.json'dan alır.

Çıktılar:
  index.html             GitHub Pages'in yayınladığı site (PWA bağlantılarıyla)
  sw.js                  önbellek adı sürüme göre güncellenir
  derleme/uygulama.html  Android uygulamasının ve önizlemenin kullandığı tek dosya
"""
import base64, json, os, re, sys

KOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
WEB = os.path.join(KOK, 'kaynak', 'web')

def oku(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return f.read()

def yaz(yol, metin):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    with open(yol, 'w', encoding='utf-8') as f:
        f.write(metin)

def birlestir(klasor, uzanti):
    d = os.path.join(WEB, klasor)
    adlar = sorted(x for x in os.listdir(d) if x.endswith(uzanti))
    return ''.join(oku(d, a) for a in adlar), adlar

def font(aile, agirlik, dosya):
    with open(os.path.join(WEB, 'fonts', dosya), 'rb') as f:
        b = base64.b64encode(f.read()).decode()
    return ("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;"
            "src:url(data:font/woff;base64,%s) format('woff')}" % (aile, agirlik, b))

def derle():
    surum = json.loads(oku(KOK, 'kaynak', 'surum.json'))
    css, css_adlar = birlestir('stil', '.css')
    js, js_adlar = birlestir('js', '.js')
    js = js.replace('{{SURUM}}', surum['surum']).replace('{{YENILIKLER}}', json.dumps(surum['yenilikler'], ensure_ascii=False))
    kalan = re.findall(r'\{\{[A-Z_]+\}\}', js)
    if kalan:
        sys.exit('Doldurulmamış yer tutucu: %s' % kalan)
    fonts = ('<style>\n/* Familjen Grotesk, Atkinson Hyperlegible, JetBrains Mono: SIL Open Font License 1.1 */\n' + '\n'.join([
        font('Familjen Grotesk', '500 600', 'fam600.woff'), font('Familjen Grotesk', 700, 'fam700.woff'),
        font('Atkinson Hyperlegible', 400, 'atk400.woff'), font('Atkinson Hyperlegible', 700, 'atk700.woff'),
        font('JetBrains Mono', '400 600', 'jb500.woff'), font('JetBrains Mono', 700, 'jb700.woff')]) + '\n</style>')
    libs = ('<script>\n/* qrcode-generator, (c) Kazuhiko Arase, MIT */\n' + oku(WEB, 'kutuphaneler', 'qrcode.js') +
            '\n</script>\n<script>\n/* jsQR, (c) Cosmo Wolfson, Apache-2.0 */\n' + oku(WEB, 'kutuphaneler', 'jsQR.js') + '\n</script>')
    html = (oku(WEB, 'sablon.html').replace('<!--CSS-->', css).replace('<!--JS-->', js)
            .replace('<!--FONTS-->', fonts).replace('<!--LIBS-->', libs))
    pwa = ('<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n'
           '<link rel="apple-touch-icon" href="apple-touch-icon.png">')
    yaz(os.path.join(KOK, 'derleme', 'uygulama.html'), html)
    yaz(os.path.join(KOK, 'index.html'), html.replace('<!--PWA-->', pwa))
    sw = oku(KOK, 'sw.js')
    yaz(os.path.join(KOK, 'sw.js'), re.sub(r"const CACHE='[^']*';", "const CACHE='yoklama-%s';" % surum['surum'], sw, count=1))
    print('Yoklama Defteri %s derlendi: %d stil, %d js dosyası, %d KB' % (surum['surum'], len(css_adlar), len(js_adlar), len(html) // 1024))

if __name__ == '__main__':
    derle()
