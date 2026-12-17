/* SITEC shared question schema v1. Standalone; no DOM or storage dependencies. */
const SitecQuestionBank=(()=>{
"use strict";
const version=1, criteria=["vocabulary","reasoning","grammar","distractors","reading"];
const levels=["bronze","silver","gold"], choices={bronze:2,silver:3,gold:4};
const types=["meaning","synonym","antonym","spelling","word-formation","phrasal-verb","grammar","sentence-completion"];
const norm=x=>typeof x==="string"?x.normalize("NFC").trim().replace(/\s+/g," ").toLowerCase():"";
const nonempty=x=>typeof x==="string"&&!!x.trim();
function classify(r){if(!r||!criteria.every(k=>Number.isInteger(r[k])&&r[k]>=0&&r[k]<=2))throw new Error("Invalid difficulty rubric");const score=criteria.reduce((n,k)=>n+r[k],0);return {score,level:score<=3?"bronze":score<=6?"silver":"gold"}}
function validate(q){
 const errors=[];const require=(ok,msg)=>{if(!ok)errors.push(msg)};
 if(!q||typeof q!=="object"||Array.isArray(q))return ["Question must be an object"];
 require(q.schemaVersion===version,"Invalid schemaVersion");
 require(nonempty(q.id)&&/^[A-Za-z0-9_-]+$/.test(q.id),"Invalid id");
 const s=q.source||{};
 require(["book","special","general"].includes(s.category),"Invalid category");
 require(nonempty(s.reference),"Missing source reference");
 require(nonempty(s.theme),"Missing theme");
 if(s.category==="book"){require(["ff","gs"].includes(s.series),"Invalid book series");require(Number.isInteger(s.book)&&s.book>=1&&s.book<= (s.series==="ff"?6:12),"Invalid book");require(Number.isInteger(s.unit)&&s.unit>=1,"Invalid unit")}
 if(s.category==="special")require(nonempty(s.skill),"Missing special skill");
 if(s.category==="general")require(["A1","A2","B1"].includes(s.cefr),"Invalid CEFR");
 require(nonempty(q.targetWord),"Missing target word");require(nonempty(q.wordClass),"Missing word class");
 require(types.includes(q.type),"Invalid question type");require(nonempty(q.prompt),"Missing prompt");require(nonempty(q.answer),"Missing answer");
 require(levels.includes(q.difficulty),"Invalid difficulty");
 require(s.category!=="book"||q.difficulty!=="gold","Gold is independent vocabulary only");
 if(s.category==="general")require(({bronze:"A1",silver:"A2",gold:"B1"})[q.difficulty]===s.cefr,"General vocabulary CEFR must match tier");
 if(q.difficulty==="gold")require(["meaning","synonym","antonym","word-formation","phrasal-verb","sentence-completion"].includes(q.type),"Gold requires vocabulary-based questions");
 try{require(classify(q.rubric).level===q.difficulty,"Difficulty does not match rubric")}catch(e){errors.push(e.message)}
 require(["draft","approved","rejected"].includes(q.reviewStatus),"Invalid review status");
 const g=q.games||{};require(Object.keys(g).length>0,"Missing game compatibility");
 for(const k of Object.keys(g)){const v=g[k];require(["runner","locksmith"].includes(k),"Unknown game "+k);if(!v||typeof v!=="object"){errors.push("Invalid game settings "+k);continue}
 require(Number.isFinite(v.minSeconds)&&v.minSeconds>0,"Invalid response time "+k);
 if(k==="runner"){const d=v.distractors;require(Array.isArray(d)&&d.length===choices[q.difficulty]-1&&d.every(nonempty),"Wrong distractor count or format");if(Array.isArray(d)){const a=[q.answer,...d].map(norm);require(new Set(a).size===a.length,"Duplicate answer choices")}require(v.minSeconds<=({bronze:6,silver:4,gold:3}[q.difficulty]),"Response time exceeds starting timer")}
 if(k==="locksmith"){require(/^[a-z]{2,24}$/i.test(q.answer||""),"Locksmith requires a single alphabetic word");require(v.minSeconds<=60,"Response time exceeds chest timer")}
 }
 return errors;
}
function validateBank(rows){if(!Array.isArray(rows))return [{id:null,errors:["Bank must be an array"]}];const ids=new Set(),out=[];for(const q of rows){const errors=validate(q),id=q?.id;if(ids.has(id))errors.push("Duplicate question ID");ids.add(id);if(errors.length)out.push({id,errors})}return out}
function select(rows,f){if(!Array.isArray(rows)||!f||!["runner","locksmith"].includes(f.game)||!levels.includes(f.difficulty)||!["book","special","general"].includes(f.category)||!Number.isFinite(f.seconds)||f.seconds<=0)return [];if(f.category==="book"&&(!["ff","gs"].includes(f.series)||!Number.isInteger(f.book)||!Array.isArray(f.units)||!f.units.length))return [];if(f.category==="special"&&!nonempty(f.skill))return [];if(f.category==="general"&&!["A1","A2","B1"].includes(f.cefr))return [];const seen=new Set(f.excludeIds||[]);return rows.filter(q=>{if(validate(q).length||q.reviewStatus!=="approved"||seen.has(q.id)||q.difficulty!==f.difficulty)return false;const s=q.source,g=q.games[f.game];if(!g||g.minSeconds>f.seconds||s.category!==f.category)return false;if(f.theme&&s.theme!==f.theme)return false;if(f.category==="book"&&(s.series!==f.series||s.book!==f.book||!f.units.includes(s.unit)))return false;if(f.category==="special"&&s.skill!==f.skill)return false;if(f.category==="general"&&s.cefr!==f.cefr)return false;seen.add(q.id);return true})}
return Object.freeze({version,classify,validate,validateBank,select});
})();
