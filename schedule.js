/* Timeline based on final Hankyu itinerary 2026-12-09. All timestamps are Morocco local time (UTC+1 in December). */
(()=>{
const root=document.getElementById('calendarGrid');if(!root)return;
const buttons=[...document.querySelectorAll('[data-tz]')];
const dates=['2026-12-19','2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26'];
// Timed transport is confirmed; approximate sightseeing/check-in slots are marked tentative.
const e=[
 ['12/19','06:25','08:55','stay','成田集合・チェックイン','成田第2ターミナル3階に日本時間14:25集合（モロッコ時間06:25）。搭乗までの区間は表示上の目安。',0],
 ['12/19','08:55','21:40','flight','QR809 成田→ドーハ','便の発着時刻をモロッコ時間に換算。成田16:55発／ドーハ23:40着は各空港現地時刻。',1],
 ['12/19','23:10','12/20 06:35','flight','QR4567 ドーハ→カサブランカ','ドーハ12/20 01:10発、カサブランカ06:35着。',1],
 ['12/20','08:15','09:00','car','空港→駅 送迎','08:15頃に駅へ移動、08:45頃駅着（英文日程表の目安）。',0],
 ['12/20','10:28','14:33','train','ONCF606 フェズ行','1等車・指定席。列車の時刻は確定日程表による。',1],
 ['12/20','14:45','15:30','stay','フェズ ホテルへ','駅で英語ドライバーと合流。ホテル到着は目安。',0],
 ['12/21','09:00','13:00','tour','フェズ半日観光','09:00ホテル集合。13:00頃終了（英文日程表）。',1],
 ['12/21','13:00','18:00','free','フェズ自由行動','観光後の時間帯。終了時刻は表示上の目安です。',0],
 ['12/22','08:30','12:00','car','車 フェズ→シャウエン','所要約3時間30分、08:30出発。',1],
 ['12/22','12:00','13:00','meal','シャウエン 昼食','英文日程表：Bab Ssourにて昼食（ドリンク別）。',1],
 ['12/22','13:00','15:30','tour','シャウエン旧市街','13:00観光開始。終了時刻は目安。',0],
 ['12/22','15:30','18:00','free','シャウエン自由行動','ホテルチェックインを含む、目安。',0],
 ['12/23','08:00','10:30','car','車 シャウエン→タンジェ駅','08:00ホテル発／10:30頃駅着。',1],
 ['12/23','11:00','13:17','train','ONCF2021 カサブランカへ','タンジェ11:00発 → カサ・ヴォヤジャール13:17着。',1],
 ['12/23','13:43','16:37','train','ONCF116 マラケシュへ','13:43乗換駅発 → マラケシュ16:37着。',1],
 ['12/23','17:30','18:00','stay','ホテルへ送迎','17:30頃送迎、18:00頃着（英文日程表）。',0],
 ['12/24','09:00','13:00','tour','マラケシュ半日観光','09:00ホテル集合。13:00頃終了（英文日程表）。',1],
 ['12/24','13:00','19:00','free','マラケシュ自由行動','13:00以降は自由時間。終了時刻は表示用の仮置き。',0],
 ['12/25','08:15','11:15','car','車 マラケシュ→空港','08:15ホテル発、約3時間。',1],
 ['12/25','14:30','22:15','flight','QR1398 カサブランカ→ドーハ','カサブランカ14:30発、ドーハ翌日00:15着（空港現地時刻）。',1],
 ['12/26','00:15','09:55','flight','QR806 ドーハ→成田','ドーハ02:15発・成田17:55着（空港現地時刻）。',1]
];
const color={flight:'#2c6966',train:'#2c6966',car:'#2c6966',tour:'#586aa3',meal:'#9d7b47',stay:'#837271',free:'#b3a58d'};
const names={flight:'航空機',train:'鉄道',car:'車で移動',tour:'観光',meal:'食事',stay:'ホテル',free:'自由時間'};
function iso(day,time){const [mm,dd]=day.replace('12/','12/').split('/').map(Number);return '2026-'+String(mm).padStart(2,'0')+'-'+String(dd).padStart(2,'0')+'T'+time+':00+01:00';}
function absolute(day,time){if(time.includes(' ')){const [d,t]=time.split(' ');return new Date(iso(d,t)).getTime()}return new Date(iso(day,time)).getTime();}
const rows=e.map(([day,from,to,kind,title,detail,firm])=>({start:absolute(day,from),end:absolute(day,to),kind,title,detail,firm}));
let timezone='Africa/Casablanca';
function dayStr(ms){const p=new Intl.DateTimeFormat('en-US',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(ms));const get=t=>p.find(x=>x.type===t)?.value;return get('year')+'-'+get('month')+'-'+get('day');}
function parts(ms){const f=new Intl.DateTimeFormat('en-US',{timeZone:timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms));const x=t=>Number(f.find(p=>p.type===t)?.value||0);return x('hour')*60+x('minute');}
function clock(ms){return new Intl.DateTimeFormat('ja-JP',{timeZone:timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(ms));}
const startHour=6,slot=38,height=(24-startHour)*slot;
function render(){
 root.replaceChildren();
 const head=document.createElement('div');head.className='calendarHead';
 const label=document.createElement('div');label.className='calendarCorner';label.textContent='時刻';
 head.append(label);
 const tz=timezone==='Asia/Tokyo';
 const first=new Date(tz?'2026-12-19T00:00:00+09:00':'2026-12-19T00:00:00+01:00');
 const displayDates=Array.from({length:8},(_,i)=>{const d=new Date(first.getTime()+i*86400000);return dayStr(d.getTime())});
 for(const d of displayDates){const x=document.createElement('div');x.className='calendarDayHead';x.textContent=d.slice(5).replace('-','/')+' '+['日','月','火','水','木','金','土'][new Date(d+'T12:00:00Z').getUTCDay()];head.append(x)}
 root.append(head);
 const grid=document.createElement('div');grid.className='calendarBody';grid.style.gridTemplateColumns='55px repeat('+displayDates.length+',minmax(132px,1fr))';
 const hours=document.createElement('div');hours.className='calendarHours';hours.style.height=height+'px';
 for(let h=startHour;h<=24;h+=2){const mark=document.createElement('span');mark.style.top=((h-startHour)*slot-8)+'px';mark.textContent=String(h).padStart(2,'0')+':00';hours.append(mark)}grid.append(hours);
 for(const d of displayDates){
  const day=document.createElement('div');day.className='calendarDay';day.style.height=height+'px';const start=new Date(d+'T00:00:00'+(tz?'+09:00':'+01:00')).getTime();const end=start+86400000;
  for(const item of rows){
   const a=Math.max(item.start,start),b=Math.min(item.end,end);
   if(b<=a)continue;
   const begin=Math.max((a-start)/60000,startHour*60),finish=Math.min((b-start)/60000,24*60);
   if(finish<=begin)continue;
   const top=(begin-startHour*60)*slot/60,high=Math.max(19,(finish-begin)*slot/60);
   const block=document.createElement('div');block.className='calendarEvent';
   block.style.top=top+'px';block.style.height=high+'px';block.style.background=color[item.kind];
   const kindName=names[item.kind];const clippedStart=(a-start)<startHour*3600000;const short=(clippedStart?'継続中':clock(a))+' '+kindName+'｜'+item.title;
   block.textContent=short;block.title=kindName+'｜'+item.title+'｜'+clock(item.start)+'〜'+clock(item.end)+'（'+(tz?'日本':'モロッコ')+'時間）\n'+item.detail+(item.firm?'':'\n※終了時間などは目安');
   block.setAttribute('aria-label',block.title);day.append(block);
  }
  grid.append(day);
 }
 root.append(grid);
 buttons.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.tz==='JP')===tz)));
 document.getElementById('calendarTimeNote').textContent=tz?'日本時間（JST）で表示中。現地時間に対して8時間進みます。':'モロッコ時間（12月はJSTより8時間遅い）で表示中。成田・ドーハの便も換算しています。';
}
buttons.forEach(b=>b.addEventListener('click',()=>{timezone=b.dataset.tz==='JP'?'Asia/Tokyo':'Africa/Casablanca';render()}));
render();
})();