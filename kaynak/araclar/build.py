import base64
D='/home/claude/yd3/'
s=open(D+'app.html',encoding='utf-8').read()
def ff(fam,w,f):
    b=base64.b64encode(open(D+'fonts/'+f,'rb').read()).decode()
    return f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:swap;src:url(data:font/woff;base64,{b}) format('woff')}}"
fonts='<style>\n/* Familjen Grotesk, Atkinson Hyperlegible, JetBrains Mono: SIL Open Font License 1.1 */\n'+'\n'.join([
 ff('Familjen Grotesk','500 600','fam600.woff'),ff('Familjen Grotesk',700,'fam700.woff'),
 ff('Atkinson Hyperlegible',400,'atk400.woff'),ff('Atkinson Hyperlegible',700,'atk700.woff'),
 ff('JetBrains Mono','400 600','jb500.woff'),ff('JetBrains Mono',700,'jb700.woff')])+'\n</style>'
q=open(D+'dl/qg/js/dist/qrcode.js',encoding='utf-8').read();j=open(D+'dl/jq/dist/jsQR.js',encoding='utf-8').read()
libs='<script>\n/* qrcode-generator, (c) Kazuhiko Arase, MIT */\n'+q+'\n</script>\n<script>\n/* jsQR, (c) Cosmo Wolfson, Apache-2.0 */\n'+j+'\n</script>'
out=s.replace('<!--FONTS-->',fonts).replace('<!--LIBS-->',libs)
open(D+'index.html','w',encoding='utf-8').write(out)
open(D+'index-pwa.html','w',encoding='utf-8').write(out.replace('<!--PWA-->','<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">'))
print(len(out)//1024,'KB')
