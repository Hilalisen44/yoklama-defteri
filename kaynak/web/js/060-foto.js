/* ================= fotoğraf deposu ================= */
const PDB={db:null,
  open(){if(this.db)return Promise.resolve(this.db);return new Promise((res,rej)=>{try{const r=indexedDB.open('yoklama-foto',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>{this.db=r.result;res(this.db)};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})},
  op(mode,fn){return this.open().then(db=>new Promise((res,rej)=>{const tx=db.transaction('p',mode),st=tx.objectStore('p');const r=fn(st);tx.oncomplete=()=>res(r&&r.result);tx.onerror=()=>rej(tx.error)}))},
  put(k,v){return this.op('readwrite',st=>st.put(v,k))},get(k){return this.op('readonly',st=>st.get(k))},del(k){return this.op('readwrite',st=>st.delete(k))}};
function shrinkImage(file,max=1280){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};img.onerror=rej;img.src=fr.result};fr.onerror=rej;fr.readAsDataURL(file)})}
function loadThumbs(root){root.querySelectorAll('img[data-photo]:not([src])').forEach(img=>{PDB.get(img.dataset.photo).then(v=>{if(v)img.src=v;else img.alt=t('Fotoğraf')}).catch(()=>{})})}

