(()=>{
'use strict';
const root=document.getElementById('packing');if(!root)return;
const key='morocco-2026-packing-v1';
const boxes=[...root.querySelectorAll('[data-packing-key]')];
function read(){try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}}
function counts(){document.getElementById('packingCount').textContent=boxes.filter(b=>b.checked).length+' / '+boxes.length+' 完了';root.querySelectorAll('.packingGroup').forEach(g=>{const bs=[...g.querySelectorAll('input')];g.querySelector('.packingGroupCount').textContent=bs.filter(b=>b.checked).length+' / '+bs.length;});}
function restore(){const saved=read();boxes.forEach(b=>b.checked=saved[b.dataset.packingKey]===true);counts();}
boxes.forEach(b=>b.addEventListener('change',()=>{const saved=read();saved[b.dataset.packingKey]=b.checked;try{localStorage.setItem(key,JSON.stringify(saved));}catch{document.getElementById('packingSaveNote').textContent='このブラウザでは保存できません。チェック状態はページを閉じると失われます。';}counts();}));
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)restore();});restore();
})();
