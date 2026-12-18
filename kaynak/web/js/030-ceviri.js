const LANG=()=>S&&S.settings&&S.settings.lang==='en'?'en':'tr';
function t(k,v){let s=(LANG()==='en'&&EN[k])||k;if(s.endsWith('_t'))s=s.slice(0,-2);if(v)s=s.replace(/\{(\w+)\}/g,(m,n)=>v[n]!==undefined?v[n]:m);return s}
const NM=()=>NAMES[LANG()];

