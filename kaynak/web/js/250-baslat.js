renderAll();
let start='bugun';try{start=sessionStorage.getItem('yd-tab')||'bugun'}catch(e){}
show(start);nativeSync();pullMarks();
if(loaded.fresh&&!IN_FRAME&&!mobileWeb())setTimeout(()=>openIntro(0),300);
else if(!loaded.fresh&&S.seen!==APPVER)setTimeout(openNews,400);
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&document.querySelector('link[rel="manifest"]')){navigator.serviceWorker.register('sw.js').catch(()=>{})}
