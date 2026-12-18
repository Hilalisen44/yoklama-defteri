/* ================= tema ================= */
const root=document.documentElement,hostTheme=root.getAttribute('data-theme');
function applyLook(){
  const th=S.settings.theme;if(th==='light'||th==='dark')root.setAttribute('data-theme',th);else if(hostTheme)root.setAttribute('data-theme',hostTheme);else root.removeAttribute('data-theme');
  if(S.settings.fs==='n')root.removeAttribute('data-fs');else root.setAttribute('data-fs',S.settings.fs);
  root.lang=LANG();
  if(IS_APP&&window.YoklamaApp.setBars){const dark=th==='dark'||(th!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);try{window.YoklamaApp.setBars(dark)}catch(e){}}
}

