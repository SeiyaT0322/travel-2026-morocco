/* Timeline based on final Hankyu itinerary 2026-12-09. All timestamps are Morocco local time (UTC+1 in December). */
(()=>{
const root=document.getElementById('calendarGrid');if(!root)return;
const buttons=[...document.querySelectorAll('[data-tz]')];
const dates=['2026-12-19','2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26'];
// Timed transport is confirmed; approximate sightseeing/check-in slots are marked tentative.
const e=[
 ['12/19','06:25','08:55','stay','成田集合・チェックイン','成田第2ターミナル3階に日本時間14:25集合（モロッコ時間06:25）。搭乗までの区間は表示上の目安。',0],
 ['12/19','08:55','21:40','flight','QR809 成田→ドーハ','便の発着時刻をモロッコ時間に換算。成田16:55発／ドーハ23:40着は各空港現地時刻。',1],
 ['12/20','06:30','14:55','flight','AT217 ドーハ→カサブランカ（変更通知）','12/20 05:01受信SMSのドーハ08:30発予定。到着14:55は飛行時間8時間25分からの推定。実績未確認。',0],
 // 12/20 onward ground transport was rearranged; actual times not verified, omitted rather than showing obsolete tickets.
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
 ['12/25','08:15','12:30','car','車 マラケシュ→空港','08:15ホテル発、英文日程表では12:30空港着予定（移動約3時間の案内もあり）。',0],
 ['12/25','14:30','22:15','flight','QR1398 カサブランカ→ドーハ','カサブランカ14:30発、ドーハ翌日00:15着（空港現地時刻）。',1],
 ['12/26','00:15','09:55','flight','QR806 ドーハ→成田','ドーハ02:15発・成田17:55着（空港現地時刻）。',1]
];
const color={flight:'#2c6966',train:'#2c6966',car:'#2c6966',tour:'#586aa3',meal:'#9d7b47',stay:'#837271',free:'#b3a58d'};
const names={flight:'航空機',train:'鉄道',car:'車で移動',tour:'観光',meal:'食事',stay:'ホテル',free:'自由時間'};
function iso(day,time){const [mm,dd]=day.replace('12/','12/').split('/').map(Number);return '2026-'+String(mm).padStart(2,'0')+'-'+String(dd).padStart(2,'0')+'T'+time+':00+01:00';}
function absolute(day,time){if(time.includes(' ')){const [d,t]=time.split(' ');return new Date(iso(d,t)).getTime()}return new Date(iso(day,time)).getTime();}
const rows=e.map(([day,from,to,kind,title,detail,firm])=>({start:absolute(day,from),end:absolute(day,to),kind,title,detail,firm}));
let timezone='Africa/Casablanca';
// Fixed, verified offsets for this December 2026 trip; no device tz database dependency.
function displayOffset(){return timezone==='Asia/Tokyo'?540:60;}
function localDate(ms){return new Date(ms+displayOffset()*60000);}
function clock(ms){return localDate(ms).toISOString().slice(11,16);}
const startHour=0,slot=38,height=(24-startHour)*slot;
function render(){
 root.replaceChildren();
 const head=document.createElement('div');head.className='calendarHead';
 const label=document.createElement('div');label.className='calendarCorner';label.textContent='時刻';
 head.append(label);
 const tz=timezone==='Asia/Tokyo';
 const displayDates=dates.filter(d=>d>='2026-12-19'&&d<='2026-12-26');
 for(const d of displayDates){const x=document.createElement('div');x.className='calendarDayHead';x.textContent=d.slice(5).replace('-','/')+' '+['日','月','火','水','木','金','土'][new Date(d+'T12:00:00Z').getUTCDay()];head.append(x)}
 root.append(head);
 const grid=document.createElement('div');grid.className='calendarBody';grid.style.gridTemplateColumns='55px repeat('+displayDates.length+',minmax(132px,1fr))';
 const hours=document.createElement('div');hours.className='calendarHours';hours.style.height=height+'px';
 for(let h=startHour;h<=24;h+=2){const mark=document.createElement('span');mark.style.top=((h-startHour)*slot-8)+'px';mark.textContent=String(h).padStart(2,'0')+':00';hours.append(mark)}grid.append(hours);
 for(const d of displayDates){
  const day=document.createElement('div');day.className='calendarDay';day.style.height=height+'px';const start=Date.parse(d+'T00:00:00Z')-displayOffset()*60000;const end=start+86400000;
  for(const item of rows){
   const a=Math.max(item.start,start),b=Math.min(item.end,end);
   if(b<=a)continue;
   const begin=Math.max((a-start)/60000,startHour*60),finish=Math.min((b-start)/60000,24*60);
   if(finish<=begin)continue;
   const top=(begin-startHour*60)*slot/60,high=Math.max(19,(finish-begin)*slot/60);
   const block=document.createElement('div');block.className='calendarEvent';
   block.style.top=top+'px';block.style.height=high+'px';block.style.background=color[item.kind];
   const kindName=names[item.kind];const clippedStart=(a-start)<startHour*3600000;const short=(item.start<start||clippedStart?'継続中':clock(a))+' '+kindName+'｜'+item.title;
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
// Keep the initial viewport near 06:00, with earlier hours available by scrolling.
const scroller=root.closest('.calendarScroll');if(scroller)scroller.scrollTop=6*slot;
})();