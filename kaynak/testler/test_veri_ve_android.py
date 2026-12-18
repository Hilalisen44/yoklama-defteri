import asyncio, json, os, sys, datetime
from playwright.async_api import async_playwright
KOK=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
U='file://'+os.path.join(KOK,'derleme','uygulama.html')
OUT=os.path.join(KOK,'derleme','ekran')+'/'
os.makedirs(OUT,exist_ok=True)
# Testler hep aynı günde çalışır: örnek veriler ve Bingöl takvimi bu tarihe göre kontrol edilir.
SAAT=datetime.datetime(2026,12,18,15,0)
fails=0
def ok(c,m):
    global fails
    print(('OK  ' if c else 'FAIL')+' '+m)
    if not c: fails+=1
OLD={"v":3,"isSample":False,"profile":{"name":"Hilal","school":"Bingöl Ü."},"term":{"name":"2026-2027 Güz","start":"2026-09-21","weeks":15},
 "settings":{"theme":"auto","fs":"n","lang":"tr","passAvg":50,"passFull":60,"finalMin":50,"vizeW":40,"countExcused":True,"official":True,"notif":{"end":True,"exam":True,"risk":True},
   "scale":[["AA",90,4],["BA",85,3.5],["BB",80,3],["CB",75,2.5],["CC",70,2],["DC",60,1.5],["DD",50,1],["FD",40,.5],["FF",0,0]]},
 "holidays":[],"courses":[{"id":"c1","name":"Web","teacher":"","room":"","color":0,"absMax":4,"absUnit":"ders","vizeW":30,"credit":5,"grades":{"vize":70,"final":60,"but":None},"notes":[],"slots":[{"day":1,"start":"09:00","hours":3}]},
   {"id":"c2","name":"NTP","teacher":"","room":"","color":1,"absMax":12,"absUnit":"saat","vizeW":40,"credit":6,"grades":{"vize":55},"notes":[],"slots":[{"day":2,"start":"10:00","hours":4}]}],
 "log":[{"id":"l1","courseId":"c1","date":"2026-12-14","slotStart":"09:00","hours":3,"status":"absent"},{"id":"l2","courseId":"c2","date":"2026-12-15","slotStart":"10:00","hours":4,"status":"absent"}],
 "events":[],"study":[],"timer":None,"archive":[],"seen":"3.1"}
BRIDGE="""window.__calls=[];window.YoklamaApp={share(t){__calls.push(['share'])},copy(){},saveFile(n,t){__calls.push(['saveFile',n])},saveFile2(n,t,m){__calls.push(['saveFile2',n,m,t.length])},
 schedule(j){window.__plan=JSON.parse(j)},updateWidget(j){window.__widget=JSON.parse(j)},requestNotif(){},notifStatus(){return 'granted'},vibrate(){},setBars(){},
 printHtml(h,t){__calls.push(['printHtml',t,h.length,h.includes('<table')])},
 takeMarks(){const m=window.__marks||'[]';window.__marks='[]';return m}};"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        # 1) migration from 3.1
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2); await ctx.clock.install(time=SAAT); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U); await pg.evaluate("d=>localStorage.setItem('yoklama-defteri-v2',JSON.stringify(d))",OLD); await pg.reload(); await pg.wait_for_timeout(700)
        SURUM=json.load(open(os.path.join(KOK,'kaynak','surum.json')))['surum']
        ok(await pg.is_visible('#dlg') and SURUM in await pg.inner_text('#dlg'),'news dialog after update')
        await pg.screenshot(path=OUT+'20_news.png')
        await pg.evaluate("document.getElementById('dlg').close()")
        await pg.click('nav [data-tab="dersler"]'); await pg.wait_for_timeout(100)
        await pg.evaluate("1")
        st=await pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('yoklama-defteri-v2'));return s})()")
        c1=[c for c in st['courses'] if c['id']=='c1'][0]
        ok(st['v']==4 and [ (x['n'],x['w'],x['v'],x.get('fin',False)) for x in c1['comps']]==[('Vize',30,70,False),('Final',70,60,True)],'migrated comps '+json.dumps(c1['comps'],ensure_ascii=False))
        ok('grades' not in c1 and 'vizeW' not in c1,'old fields removed')
        t=await pg.inner_text('#v-dersler'); ok('CC' in t or 'DC' in t,'migrated result letter shown')
        await pg.click('#v-dersler .ccard >> nth=0'); await pg.wait_for_timeout(150)
        ok(await pg.locator('#dlg .comp').count()==2,'detail shows migrated comps')
        await pg.evaluate("document.getElementById('dlg').close()")
        ok(not errs,'no errors (migration) '+str(errs))
        await ctx.close()
        # 2) Android bridge simulation
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2); await ctx.add_init_script(BRIDGE); await ctx.clock.install(time=SAAT); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U); await pg.wait_for_timeout(300)
        await pg.evaluate("([d,v])=>{d.seen=v;localStorage.setItem('yoklama-defteri-v2',JSON.stringify(d))}",[OLD,SURUM]); await pg.reload(); await pg.wait_for_timeout(900)
        plan=await pg.evaluate("window.__plan")
        ends=[x for x in plan if x.get('mark')]
        ok(len(ends)>0 and ends[0]['acts']==['Geldim','Gelmedim','Ders yapılmadı'],'notif plan has mark actions (%d)'%len(ends))
        mk=ends[0]['mark']
        await pg.evaluate("m=>{window.__marks=JSON.stringify([{...m,st:'absent'}]);YoklamaPullMarks()}",mk); await pg.wait_for_timeout(200)
        st=await pg.evaluate("JSON.parse(localStorage.getItem('yoklama-defteri-v2'))")
        ok(any(l['courseId']==mk['c'] and l['date']==mk['d'] and l['status']=='absent' for l in st['log']),'mark pulled into log')
        await pg.click('nav [data-tab="dersler"]'); await pg.click('#v-dersler [data-act="report"]'); await pg.wait_for_timeout(150)
        await pg.click('#dlg [data-act="printReport"]'); await pg.wait_for_timeout(150)
        await pg.click('nav [data-tab="dersler"]'); await pg.click('#v-dersler [data-act="csv"]'); await pg.wait_for_timeout(150)
        await pg.click('nav [data-tab="ayarlar"]'); await pg.click('details[data-key="g-data"] > summary'); await pg.click('[data-act="backupFile"]'); await pg.wait_for_timeout(300)
        calls=await pg.evaluate("window.__calls"); print(calls)
        ok(any(c[0]=='printHtml' and c[3] for c in calls),'printHtml called with table')
        ok(any(c[0]=='saveFile2' and c[2]=='text/csv' for c in calls),'csv via saveFile2')
        ok(any(c[0]=='saveFile2' and 'yedek' in c[1] for c in calls),'backup via saveFile2')
        lb=await pg.evaluate("JSON.parse(localStorage.getItem('yoklama-defteri-v2')).lastBackup")
        ok(lb is None,'backup not marked before native confirm')
        await pg.evaluate("YoklamaSaved('yoklama-defteri-yedek-2026-12-18.json')")
        lb=await pg.evaluate("JSON.parse(localStorage.getItem('yoklama-defteri-v2')).lastBackup")
        ok(lb is not None,'backup marked after native confirm')
        ok('Bildirimler açık' in await pg.inner_text('#v-ayarlar'),'notif settings in app')
        ok(not errs,'no errors (bridge) '+str(errs))
        await ctx.close()
        # 3) English + dark screenshots of sample
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme='dark'); await ctx.clock.install(time=SAAT); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U); await pg.wait_for_timeout(500); await pg.evaluate("document.getElementById('dlg').close()")
        await pg.screenshot(path=OUT+'21_dark_today.png',full_page=True)
        await pg.click('nav [data-tab="dersler"]'); await pg.click('#v-dersler .ccard:has-text("Mikrobilgisayar")'); await pg.wait_for_timeout(150)
        await pg.screenshot(path=OUT+'22_dark_detail.png')
        await pg.evaluate("document.getElementById('dlg').close()")
        await pg.click('nav [data-tab="ayarlar"]'); await pg.click('details[data-key="g-look"] > summary'); await pg.click('[data-act="lang"][data-v="en"]'); await pg.wait_for_timeout(150)
        for tab in ['bugun','dersler','takvim','ayarlar','program']:
            await pg.click(f'nav [data-tab="{tab}"]'); await pg.wait_for_timeout(100)
            txt=await pg.inner_text(f'#v-{tab}')
            tr=[w for w in ['Gelmezsen','Sınav modu','Bu hafta','Hedef ortalama','Akademik','Dönem raporu','Teori','Uygulama'] if w in txt]
            ok(not tr,f'EN {tab} no Turkish UI words {tr}')
        await pg.click('nav [data-tab="bugun"]'); await pg.screenshot(path=OUT+'23_en_today.png',full_page=True)
        await pg.click('nav [data-tab="takvim"]'); await pg.click('[data-act="evView"][data-v="month"]'); await pg.screenshot(path=OUT+'24_en_month.png',full_page=True)
        ok(not errs,'no errors (en/dark) '+str(errs))
        await b.close()
asyncio.run(main())
print('HATA SAYISI',fails);sys.exit(1 if fails else 0)
