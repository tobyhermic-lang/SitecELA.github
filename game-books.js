/* Shared game vocabulary adapter. Uses existing syllabus, not invented textbook lists. */
const GameBooks=(()=>{
const units=g=>BOOK_SYLLABUS.books[g]?.units||[];
function words(g,u){const selected=units(g).filter(x=>u==='all'||String(x.unit)===String(u));return [...new Set(selected.flatMap(x=>g==='6'?(GS6_EXAM_PROFILE.examVocabulary[x.unit-1]||[]):x.vocabulary||[]).map(x=>x.toLowerCase().trim()).filter(x=>/^[a-z]{3,24}$/.test(x)))];}
function config(){const p=new URLSearchParams(location.search),g=p.get('grade'),u=p.get('unit')||'all';if(p.get('category')!=='book'||!['3','4','5','6'].includes(g))return null;const w=words(g,u);return w.length>=4?{g,u,w,label:'Global Success '+g+' · '+(u==='all'?'All available units':'Unit '+u)}:null}
function mask(w,d){return [...w].map((c,i)=>i===0||i===w.length-1|| (d===0&&i%2===0)?c:'_').join(' ')}
return {units,words,config,mask};
})();