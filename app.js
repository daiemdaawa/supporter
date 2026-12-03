const SEED={"set": {"title": "داعم الشيخ جلال", "sub": "صندوق الدعم والمساهمات", "open": 0}, "mem": [], "inc": [], "exp": [], "cats": ["قروض حسن", "اعتكاف ورحلات", "باقة إنترنت", "دعم أفراد", "معدات تصوير وتقنية", "مناسبات اجتماعية", "مساجد وأنشطة دينية", "مصروفات متنوعة"]};
const AR=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],PAYS=['كاش','تحويل بنكي','إنستاباي','فودافون كاش'];
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),today=()=>new Date().toISOString().slice(0,10),mnow=()=>today().slice(0,7),fmt=n=>Math.round(n).toLocaleString('en-US'),sum=a=>a.reduce((t,x)=>t+(+x.amt||0),0),hue=n=>(n.charCodeAt(0)*47)%360;
const ml=k=>AR[+k.slice(5)-1]+' '+k.slice(0,4);
let S,db=null,tab='dash',mo='',q='';
function months(){const a=[...S.inc,...S.exp].map(x=>x.m).filter(Boolean).sort();if(!a.length)return[mnow()];let y=+a[0].slice(0,4),m=+a[0].slice(5),e=a[a.length-1]>mnow()?a[a.length-1]:mnow(),o=[];for(;;){const k=y+'-'+String(m).padStart(2,'0');o.push(k);if(k>=e)break;if(++m>12){m=1;y++}}return o}
const lastM=()=>{const a=S.inc.map(x=>x.m).filter(Boolean).sort();return a.length?a[a.length-1]:mnow()};
const inM=k=>sum(S.inc.filter(x=>x.m==k)),exM=k=>sum(S.exp.filter(x=>x.m==k));
function dk(){return S.set.theme?S.set.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches}
function themeApply(){const r=document.documentElement;S.set.theme?r.setAttribute('data-theme',S.set.theme):r.removeAttribute('data-theme');$('#tb').textContent=dk()?'☀️':'🌙'}
function tgl(){S.set.theme=dk()?'light':'dark';save();head()}
function head(){themeApply();document.documentElement.style.setProperty('--bl',S.set.color||'#0a3d91');$('#h1').innerHTML=(S.set.logo?`<img src="${S.set.logo}" style="height:40px;width:40px;vertical-align:middle;border-radius:10px;margin-left:8px">`:'')+esc(S.set.title);$('#h2').textContent=S.set.sub}
function nav(){const t=[['dash','🏠','الرئيسية'],['inc','📥','الوارد'],['exp','📤','الصادر'],['mem','👥','الأعضاء'],['rep','📊','التقارير'],['set','⚙️','الإعدادات']];$('#nav').innerHTML='<div class="br"><b>💚</b><span>'+esc(S.set.title)+'</span></div>'+t.map(x=>`<button class="${tab==x[0]?'on':''}" onclick="go('${x[0]}')"><i>${x[1]}</i>${x[2]}</button>`).join('')}
function go(t){tab=t;q='';render()}
function render(){head();nav();$('#main').innerHTML={dash:vDash,inc:vInc,exp:vExp,mem:vMem,rep:vRep,set:vSet}[tab]()}
function memStats(){const ref=lastM(),n=k=>+k.slice(0,4)*12+ +k.slice(5);return S.mem.map(m=>{const l=S.inc.filter(x=>x.name==m.name),ms=[...new Set(l.map(x=>x.m).filter(Boolean))].sort(),last=ms.length?ms[ms.length-1]:'';return{...m,tot:sum(l),cnt:ms.length,last,reg:!!last&&n(ref)-n(last)<=2}})}
function R(k){const all=k=='all',fi=S.inc.filter(x=>all||x.m==k),fe=S.exp.filter(x=>all||x.m==k),TI=sum(fi),TE=sum(fe),open=all?(+S.set.open||0):(+S.set.open||0)+sum(S.inc.filter(x=>x.m<k))-sum(S.exp.filter(x=>x.m<k)),pay={},cat={};fi.forEach(x=>pay[x.name]=(pay[x.name]||0)+x.amt);fe.forEach(x=>cat[x.cat]=(cat[x.cat]||0)+x.amt);return{k,t:all?'التقرير الشامل':'تقرير شهر '+ml(k),TI,TE,open,close:open+TI-TE,payers:Object.entries(pay).sort((a,b)=>b[1]-a[1]),cats:Object.entries(cat).sort((a,b)=>b[1]-a[1]),exps:fe,miss:all?[]:S.mem.filter(m=>!pay[m.name]).map(m=>m.name)}}
const bar=(n,v,t,c)=>`<div style="margin-top:12px"><div class="row" style="gap:6px;flex-wrap:nowrap"><b style="flex:1">${esc(n)}</b><span>${fmt(v)} ج</span><span style="color:var(--mut);flex:0 0 46px;text-align:left">${Math.round(v*100/(t||1))}%</span></div><div style="height:9px;border-radius:6px;background:var(--soft);margin-top:4px"><div style="width:${v*100/(t||1)}%;height:100%;border-radius:6px;background:${c}"></div></div></div>`;
function vDash(){const TI=sum(S.inc),TE=sum(S.exp),bal=(+S.set.open||0)+TI-TE,st=memStats(),ms=months().slice(-12),mx=Math.max(1,...ms.map(k=>Math.max(inM(k),exM(k)))),r=R('all');
const bx=(v,l,c)=>`<div class="card sc" style="--c:${c}"><span class="big" style="color:${c}">${v}</span>${l}</div>`;
return `<div class="row" style="gap:10px;margin-bottom:12px">${bx(fmt(TI),'💰 إجمالي الوارد (ج)','var(--gr)')}${bx(fmt(TE),'📤 إجمالي المصروف (ج)','var(--rd)')}${bx(fmt(bal),'💵 الرصيد الحالي (ج)','var(--bl2)')}${bx(S.mem.length,'👥 الأعضاء','var(--bl2)')}${bx(st.filter(x=>x.reg).length,'✅ منتظمون','var(--gr)')}${bx(st.filter(x=>!x.reg).length,'⚠️ متأخرون','var(--rd)')}</div>
<div class="card"><b>📊 الوارد والمصروف — آخر ${ms.length} شهر</b><div style="display:flex;gap:3px;align-items:flex-end;margin-top:12px">${ms.map(k=>`<div style="flex:1;text-align:center;font-size:10px"><div style="display:flex;gap:1px;align-items:flex-end;height:120px"><i style="flex:1;background:var(--gr);height:${inM(k)*120/mx}px;border-radius:4px 4px 0 0"></i><i style="flex:1;background:var(--rd);height:${exM(k)*120/mx}px;border-radius:4px 4px 0 0"></i></div>${+k.slice(5)}/${k.slice(2,4)}</div>`).join('')}</div><p style="color:var(--mut);margin:8px 0 0">🟩 وارد &nbsp; 🟥 مصروف</p></div>
<div class="card"><b>🧾 توزيع المصروفات</b>${r.cats.map(([n,v])=>bar(n,v,r.TE,'var(--rd)')).join('')||'—'}</div>
<div class="card"><b>🏆 أكثر المساهمين</b>${r.payers.slice(0,5).map(([n,v],i)=>`<div class="st p" style="margin:8px 0 0"><b>${['🥇','🥈','🥉','④','⑤'][i]} ${esc(n)}</b><span class="pill">${fmt(v)} ج</span></div>`).join('')||'—'}</div>`}
function mSel(all){return `<select onchange="mo=this.value;render()">${all?'<option value="all">كل الشهور</option>':''}${months().reverse().map(k=>`<option value="${k}" ${k==mo?'selected':''}>${ml(k)}</option>`).join('')}</select>`}
function fBar(){mo=mo||lastM();return `<div class="row" style="margin-bottom:10px">${mSel(1).replace(`value="all"`,`value="all" ${mo=='all'?'selected':''}`)}<input placeholder="🔍 بحث" value="${esc(q)}" oninput="q=this.value;lst()"></div>`}
function lst(){$('#lst').innerHTML={inc:incRows,exp:expRows,mem:memRows}[tab]()}
const act=(t,id)=>`<button class="btn l" style="flex:none;padding:8px 12px" onclick="eAmt('${t}','${id}')">✏️</button><button class="btn r" style="flex:none;padding:8px 12px" onclick="del('${t}','${id}')">🗑</button>`;
const mOpts=sel=>months().reverse().map(k=>`<option value="${k}" ${k==sel?'selected':''}>${ml(k)}</option>`).join('');
function vInc(){mo=mo||lastM();return `<div class="card"><b>➕ تسجيل مبلغ وارد</b><input id="in" list="dl" placeholder="اسم العضو" style="margin-top:10px"><datalist id="dl">${S.mem.map(m=>`<option value="${esc(m.name)}">`).join('')}</datalist><div class="row" style="margin-top:8px"><input id="ia" type="number" inputmode="decimal" placeholder="المبلغ"><select id="ip">${PAYS.map(p=>`<option>${p}</option>`).join('')}</select></div><div class="row" style="margin-top:8px"><input id="id" type="date" value="${today()}"><select id="im">${mOpts(mo!='all'?mo:mnow())}</select></div><input id="it" placeholder="ملاحظات (اختياري)" style="margin-top:8px"><button class="btn g" style="width:100%;margin-top:10px" onclick="addInc()">+ إضافة</button></div>`+fBar()+`<div id="lst">${incRows()}</div>`}
function incRows(){const l=S.inc.slice().reverse().filter(x=>(mo=='all'||x.m==mo)&&x.name.includes(q)).sort((a,b)=>a.m<b.m?1:a.m>b.m?-1:0);return `<div class="card" style="text-align:center"><b style="color:var(--gr)">الإجمالي: ${fmt(sum(l))} ج • ${l.length} عملية</b></div>`+l.slice(0,150).map(x=>`<div class="st p" style="flex-wrap:wrap"><b>${esc(x.name)}</b><span class="pill">${fmt(x.amt)} ج</span><div style="flex-basis:100%;display:flex;gap:8px;align-items:center"><small style="flex:1;color:var(--mut)">${x.m?ml(x.m):''}${x.date?' • '+x.date:''} • ${esc(x.pay)}${x.note?' • '+esc(x.note):''}</small>${act('inc',x.id)}</div></div>`).join('')+(l.length>150?'<p style="text-align:center;color:var(--mut)">اختر شهرًا محددًا لعرض الباقي</p>':'')}
function addInc(){const n=$('#in').value.trim(),a=+$('#ia').value,d=$('#id').value||today();if(!n||!(a>0)){alert('اكتب الاسم والمبلغ');return}S.inc.push({id:uid(),date:d,name:n,amt:a,pay:$('#ip').value,m:$('#im').value||d.slice(0,7),note:$('#it').value});if(!S.mem.some(x=>x.name==n))S.mem.push({id:uid(),name:n,phone:'',note:''});save();render()}
function vExp(){mo=mo||lastM();return `<div class="card"><b>➖ تسجيل مصروف</b><input id="en" placeholder="البند" style="margin-top:10px"><div class="row" style="margin-top:8px"><input id="ea" type="number" inputmode="decimal" placeholder="المبلغ"><select id="ec">${S.cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div><div class="row" style="margin-top:8px"><input id="ed" type="date" value="${today()}"><select id="em">${mOpts(mo!='all'?mo:mnow())}</select></div><input id="ew" placeholder="المستفيد (اختياري)" style="margin-top:8px"><button class="btn r" style="width:100%;margin-top:10px" onclick="addExp()">+ إضافة</button></div>`+fBar()+`<div id="lst">${expRows()}</div>`}
function expRows(){const l=S.exp.slice().reverse().filter(x=>(mo=='all'||x.m==mo)&&(x.item+x.cat).includes(q)).sort((a,b)=>a.m<b.m?1:a.m>b.m?-1:0);return `<div class="card" style="text-align:center"><b style="color:var(--rd)">الإجمالي: ${fmt(sum(l))} ج • ${l.length} بند</b></div>`+l.slice(0,150).map(x=>`<div class="st" style="flex-wrap:wrap;border-inline-start-color:var(--rd)"><b>${esc(x.item)}</b><span class="pill" style="background:var(--rd)">${fmt(x.amt)} ج</span><div style="flex-basis:100%;display:flex;gap:8px;align-items:center"><small style="flex:1;color:var(--mut)">${esc(x.cat)}${x.m?' • '+ml(x.m):''}${x.who?' • '+esc(x.who):''}</small>${act('exp',x.id)}</div></div>`).join('')}
function addExp(){const n=$('#en').value.trim(),a=+$('#ea').value,d=$('#ed').value||today();if(!n||!(a>0)){alert('اكتب البند والمبلغ');return}S.exp.push({id:uid(),date:d,item:n,amt:a,cat:$('#ec').value,m:$('#em').value||d.slice(0,7),who:$('#ew').value,note:''});save();render()}
function eAmt(t,id){const x=S[t].find(y=>y.id==id),n=prompt('المبلغ',x.amt);if(n!==null&&+n>0){x.amt=+n;save();render()}}
function del(t,id){if(confirm('حذف هذا السجل؟')){S[t]=S[t].filter(y=>y.id!=id);save();render()}}
function vMem(){return `<div class="card"><textarea id="mb" placeholder="أضف أسماء أعضاء جدد، كل اسم في سطر"></textarea><button class="btn g" style="width:100%;margin-top:8px" onclick="addMem()">+ إضافة الأسماء</button></div><input placeholder="🔍 بحث عن عضو" value="${esc(q)}" oninput="q=this.value;lst()" style="margin-bottom:10px"><div id="lst">${memRows()}</div>`}
function memRows(){const l=memStats().filter(m=>m.name.includes(q));return `<div class="card" style="text-align:center"><b>${l.length} عضو • منتظم ${l.filter(m=>m.reg).length} • متأخر ${l.filter(m=>!m.reg).length}</b></div>`+l.map(m=>`<div class="st ${m.reg?'p':''}" style="flex-wrap:wrap"><div class="av" style="background:hsl(${hue(m.name)} 55% 45%)">${esc(m.name[0])}</div><b>${esc(m.name)}</b><div class="tg">${m.reg?'✓ منتظم':'⚠ متأخر'}</div><div style="flex-basis:100%;display:flex;gap:6px;align-items:center"><small style="flex:1;color:var(--mut)">إجمالي ${fmt(m.tot)} ج • ${m.cnt} شهر • آخر دفعة ${m.last?ml(m.last):'—'}${m.phone?' • 📞 '+esc(m.phone):''}</small><button class="btn l" style="flex:none;padding:8px 10px" onclick="mEdit('${m.id}')">✏️</button><button class="btn l" style="flex:none;padding:8px 10px" onclick="mPh('${m.id}')">📞</button>${!m.reg&&m.phone?`<button class="btn g" style="flex:none;padding:8px 10px" onclick="wa('${m.id}')">💬</button>`:''}<button class="btn r" style="flex:none;padding:8px 10px" onclick="mDel('${m.id}')">🗑</button></div></div>`).join('')}
function addMem(){$('#mb').value.split('\n').map(x=>x.trim()).filter(Boolean).forEach(n=>{if(!S.mem.some(m=>m.name==n))S.mem.push({id:uid(),name:n,phone:'',note:''})});save();render()}
function mEdit(id){const m=S.mem.find(x=>x.id==id),n=prompt('الاسم',m.name);if(n&&n.trim()&&n.trim()!=m.name){const o=m.name;m.name=n.trim();S.inc.forEach(x=>{if(x.name==o)x.name=m.name});save();render()}}
function mPh(id){const m=S.mem.find(x=>x.id==id),n=prompt('رقم الهاتف',m.phone||'');if(n!==null){m.phone=n.trim();save();render()}}
function mDel(id){if(confirm('حذف العضو؟ (سجلات الوارد تبقى)')){S.mem=S.mem.filter(x=>x.id!=id);save();render()}}
function wa(id){const m=S.mem.find(x=>x.id==id);let p=m.phone.replace(/\D/g,'');if(p[0]=='0')p='2'+p;window.open('https://wa.me/'+p+'?text='+encodeURIComponent('السلام عليكم ورحمة الله وبركاته، تذكير بمساهمتكم في '+S.set.title+'، جزاكم الله خيرًا.'),'_blank')}
function vRep(){mo=mo||lastM();const r=R(mo),bx=(v,l,c)=>`<div class="card sc" style="--c:${c}"><span class="big" style="color:${c}">${fmt(v)}</span>${l}</div>`;
return `<div class="card">${mSel(1).replace('value="all"',`value="all" ${mo=='all'?'selected':''}`)}</div><div class="row" style="margin-bottom:12px"><button class="btn" onclick="pdfRep()">📄 PDF (A4)</button><button class="btn g" onclick="imgRep()">🖼 صورة HD</button></div>
<div class="row" style="gap:10px;margin-bottom:12px">${bx(r.open,'الرصيد المرحل (ج)','var(--bl2)')}${bx(r.TI,'الوارد (ج)','var(--gr)')}${bx(r.TE,'المصروف (ج)','var(--rd)')}${bx(r.close,'الرصيد الختامي (ج)','var(--bl2)')}</div>
<div class="card"><b>🧾 المصروفات حسب الفئة</b>${r.cats.map(([n,v])=>bar(n,v,r.TE,'var(--rd)')).join('')||'<p>لا توجد مصروفات</p>'}</div>
<div class="card"><b>💚 المساهمون (${r.payers.length})</b>${r.payers.map(([n,v],i)=>`<div class="st" style="margin:8px 0 0"><b>${i+1}. ${esc(n)}</b><span class="pill">${fmt(v)} ج</span></div>`).join('')}</div>`+(r.miss.length?`<div class="card"><b>⚠️ لم يدفعوا هذا الشهر (${r.miss.length})</b><p style="color:var(--mut)">${r.miss.map(esc).join('، ')}</p></div>`:'')}
function pdfRep(){const r=R(mo||'all'),tt=r.TE||1,bx=(l,v,c)=>`<div style="flex:1;background:${c};color:#fff;border-radius:4mm;padding:4mm 2mm;text-align:center"><div style="font-size:24px;font-weight:800">${fmt(v)}</div><div style="font-size:14px">${l} (ج)</div></div>`,rw=(a,b,c)=>`<div class="pr2"><b style="flex:1">${esc(a)}</b><em>${b}</em>${c||''}</div>`;
$('#print').innerHTML=`<div class="pg"><div class="ph"><h1>${esc(S.set.title)}</h1><h2>${esc(r.t)} — ${esc(S.set.sub)}</h2></div><div style="display:flex;gap:3mm;padding:5mm 8mm">${bx('الرصيد المرحل',r.open,'#0a3d91')}${bx('الوارد',r.TI,'#1e9e5a')}${bx('المصروف',r.TE,'#d92d2d')}${bx('الرصيد الختامي',r.close,'#0f766e')}</div><div class="sh">المصروفات حسب الفئة</div>${r.cats.map(([n,v])=>rw(n,fmt(v)+' ج',`<span style="color:#d92d2d;width:16mm">${Math.round(v*100/tt)}%</span>`)).join('')}<div class="sh">المساهمون (${r.payers.length})</div>${r.payers.map(([n,v],i)=>rw((i+1)+'. '+n,fmt(v)+' ج')).join('')}${r.k!='all'&&r.exps.length?'<div class="sh">تفاصيل المصروفات</div>'+r.exps.map(e=>rw(e.item,fmt(e.amt)+' ج',`<small style="width:38mm">${esc(e.cat)}</small>`)).join(''):''}${r.miss.length?`<div class="sh">لم يدفعوا هذا الشهر (${r.miss.length})</div><p style="padding:0 8mm;font-size:16px">${r.miss.map(esc).join('، ')}</p>`:''}<div class="pf">${new Date().toLocaleDateString('ar-EG-u-nu-latn')} • ${esc(S.set.title)}</div></div>`;$('#pgst').textContent='';setTimeout(()=>window.print(),150)}
function saveCanvas(c,name){c.toBlob(async(b)=>{try{const f=new File([b],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000)},'image/png')}
function imgRep(){const r=R(mo||'all'),W=2480,H=3508,F0='Cairo,Tahoma,Arial',c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.direction='rtl';x.fillStyle='#fff';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,W,460);g.addColorStop(0,S.set.color||'#0a3d91');g.addColorStop(1,'#1565d8');x.fillStyle=g;x.fillRect(0,0,W,460);
x.fillStyle='#fff';x.textAlign='center';x.font='bold 130px '+F0;x.fillText(S.set.title,W/2,210,W-200);x.font='80px '+F0;x.fillText(r.t,W/2,330,W-200);x.font='52px '+F0;x.fillText(S.set.sub,W/2,410,W-200);
const bs=[['الرصيد المرحل',r.open,'#0a3d91'],['الوارد',r.TI,'#1e9e5a'],['المصروف',r.TE,'#d92d2d'],['الرصيد الختامي',r.close,'#0f766e']],bw=(W-200-90)/4;
bs.forEach((b,i)=>{const bx=W-100-(i+1)*bw-i*30;x.fillStyle=b[2];x.beginPath();x.roundRect(bx,520,bw,260,36);x.fill();x.fillStyle='#fff';x.font='bold 90px '+F0;x.fillText(fmt(b[1]),bx+bw/2,660,bw-20);x.font='44px '+F0;x.fillText(b[0]+' (ج)',bx+bw/2,740,bw-20)});
let y=900,tt=r.TE||1;x.textAlign='right';x.fillStyle='#0a3d91';x.font='bold 70px '+F0;x.fillText('المصروفات حسب الفئة',W-100,y);
r.cats.slice(0,8).forEach(([n,v])=>{y+=100;x.fillStyle='#14213d';x.font='bold 54px '+F0;x.textAlign='right';x.fillText(n,W-100,y,900);x.textAlign='left';x.fillText(fmt(v)+' ج  ('+Math.round(v*100/tt)+'%)',100,y);x.fillStyle='#eef3fc';x.fillRect(100,y+16,W-200,22);x.fillStyle='#d92d2d';const w=(W-200)*v/tt;x.fillRect(W-100-w,y+16,w,22)});
y+=140;x.textAlign='right';x.fillStyle='#0a3d91';x.font='bold 70px '+F0;x.fillText('المساهمون ('+r.payers.length+')',W-100,y);
const cw=(W-260)/2;r.payers.slice(0,28).forEach(([n,v],i)=>{const col=Math.floor(i/14),rw=i%14,xr=W-100-col*(cw+60),yy=y+30+rw*88;if(rw%2==0){x.fillStyle='#eef3fc';x.fillRect(xr-cw,yy,cw,84)}x.fillStyle='#14213d';x.textAlign='right';x.font='bold 46px '+F0;x.fillText((i+1)+'. '+n,xr-14,yy+58,cw-300);x.textAlign='left';x.fillStyle='#1e9e5a';x.fillText(fmt(v)+' ج',xr-cw+14,yy+58)});
if(r.payers.length>28){x.fillStyle='#6b7794';x.textAlign='center';x.font='44px '+F0;x.fillText('+ '+(r.payers.length-28)+' آخرين',W/2,y+30+14*88+60)}
x.fillStyle='#1e9e5a';x.fillRect(0,H-130,W,130);x.fillStyle='#fff';x.textAlign='center';x.font='bold 54px '+F0;x.fillText(S.set.title+' • '+new Date().toLocaleDateString('ar-EG-u-nu-latn'),W/2,H-50,W-200);
window.__lc=c;saveCanvas(c,'تقرير-'+new Date().toLocaleDateString('ar-EG-u-nu-latn').replace(/\//g,'-')+'.png');
$('#ov').innerHTML=`<div class="md"><p>جاهزة للحفظ — لو مفتحش خيار الحفظ اضغط الزر</p><img src="${c.toDataURL('image/png')}"><br><br><button class="btn g" onclick="saveCanvas(window.__lc,'report.png')">⬇️ حفظ الصورة</button> <button class="btn l" onclick="$('#ov').innerHTML=''">إغلاق</button></div>`}
function vSet(){return `<div class="card"><label>اسم النظام</label><input id="s1" value="${esc(S.set.title)}"><br><br><label>الوصف</label><input id="s2" value="${esc(S.set.sub)}"><br><br><label>الرصيد الافتتاحي (ج)</label><input id="s3" type="number" value="${+S.set.open||0}"><br><br><label>لون الهوية</label><input id="s4" type="color" value="${S.set.color||'#0a3d91'}" style="height:56px"><br><br><label>الشعار (صورة)</label><input type="file" accept="image/*" onchange="lgo(this)"><br><br><label>فئات المصروفات (كل فئة في سطر)</label><textarea id="s5">${esc(S.cats.join('\n'))}</textarea><br><br><button class="btn g" style="width:100%" onclick="ss()">💾 حفظ</button></div>
<div class="card"><b>نسخة احتياطية</b><textarea id="bk">${esc(JSON.stringify(S))}</textarea><div class="row" style="margin-top:8px"><button class="btn" onclick="navigator.clipboard&&navigator.clipboard.writeText($('#bk').value)">نسخ</button><button class="btn l" onclick="rs()">استعادة</button></div></div>
<div class="card"><button class="btn l" style="width:100%;margin-bottom:8px" onclick="if(confirm('استرجاع البيانات الافتراضية؟ سيُستبدل كل شيء.')){S=JSON.parse(JSON.stringify(SEED));save();render()}">↩️ استرجاع بيانات الإكسل الأصلية</button><button class="btn r" style="width:100%;margin-bottom:8px" onclick="if(confirm('مسح كل الوارد والمصروف؟ (الأعضاء يبقون)')){S.inc=[];S.exp=[];save();render()}">🔄 بداية جديدة (مسح الأرقام)</button><button class="btn l" style="width:100%" onclick="sessionStorage.removeItem('in');location.reload()">تسجيل الخروج</button></div>`}
function ss(){S.set={...S.set,title:$('#s1').value||'داعم',sub:$('#s2').value,open:+$('#s3').value||0,color:$('#s4').value};S.cats=$('#s5').value.split('\n').map(x=>x.trim()).filter(Boolean);save();render()}
function rs(){try{const o=JSON.parse($('#bk').value);if(o.inc&&o.mem){S=o;save();render()}}catch(e){alert('نص غير صالح')}}
function lgo(i){const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=128;c.getContext('2d').drawImage(im,0,0,128,128);S.set.logo=c.toDataURL('image/png');save();render()};im.src=r.result};r.readAsDataURL(f)}



/* ================= Instinct cloud layer (auth + sync) ================= */
const CFG = window.APP_CONFIG || {};
const SB_URL = String(CFG.supabaseUrl || '').replace(/\/+$/, '');
const SB_KEY = CFG.supabaseAnonKey || '';
const APP_ID = CFG.app || 'app';
const CLOUD = !!(SB_URL && SB_KEY);
const LS_DOC = 'doc_' + APP_ID, LS_AUTH = 'auth_' + APP_ID, LS_SNAP = 'snap_' + APP_ID;
let AUTH = null, REMOTE_TS = 0, SYNC_MSG = '', PUSH_T = null, PUSHING = false, DIRTY = false, NEEDS_ACCESS = false, MODE = 'in';

const jget = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } };
const jset = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };

function api(path, opt) {
  opt = opt || {};
  const h = { apikey: SB_KEY, 'Content-Type': 'application/json', ...(opt.headers || {}) };
  if (AUTH && AUTH.access_token) h.Authorization = 'Bearer ' + AUTH.access_token;
  return fetch(SB_URL + path, { ...opt, headers: h });
}
function setAuth(j, email) {
  AUTH = { access_token: j.access_token, refresh_token: j.refresh_token, email: (j.user && j.user.email) || email || '', exp: Date.now() + (((j.expires_in || 3600) - 90) * 1000) };
  jset(LS_AUTH, AUTH);
}
const LS_DEV = 'dev_' + APP_ID;
function rememberDevice(e, p) { try { jset(LS_DEV, { e: e, p: p }); document.cookie = 'devkeep_' + APP_ID + '=' + encodeURIComponent(JSON.stringify({ e: e, p: p })) + ';path=/;max-age=63072000;SameSite=Lax'; } catch (x) { } }
function deviceCreds() {
  let d = jget(LS_DEV, null);
  if (!d || !d.e || !d.p) { try { const m = document.cookie.match(new RegExp('(?:^|; )devkeep_' + APP_ID + '=([^;]*)')); if (m) { d = JSON.parse(decodeURIComponent(m[1])); jset(LS_DEV, d) } } catch (x) { } }
  return (d && d.e && d.p) ? d : null;
}
function forgetDevice() { try { jset(LS_DEV, null); document.cookie = 'devkeep_' + APP_ID + '=;path=/;max-age=0' } catch (x) { } }
async function authRefresh() {
  const cur = jget(LS_AUTH, null);
  if (cur && cur.refresh_token && (!AUTH || cur.refresh_token !== AUTH.refresh_token)) AUTH = cur;
  if (!AUTH || !AUTH.refresh_token) return false;
  try {
    const r = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: AUTH.refresh_token }) });
    if (!r.ok) return false;
    setAuth(await r.json(), AUTH.email); return true;
  } catch (e) { return false }
}
async function authReady() {
  AUTH = jget(LS_AUTH, null);
  if (AUTH && AUTH.exp && AUTH.exp < Date.now()) { if (!(await authRefresh())) AUTH = null }
  if (!AUTH) { const d = deviceCreds(); if (d) { try { await signIn(d.e, d.p) } catch (x) { AUTH = null } } }
  if (!AUTH) { jset(LS_AUTH, null); return false }
  return true;
}
async function signIn(email, pw) {
  const r = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email, password: pw }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description || j.msg || j.message || 'بيانات الدخول غير صحيحة');
  setAuth(j, email);
  rememberDevice(email, pw);
}
async function signUp(email, pw) {
  const r = await api('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email: email, password: pw }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.msg || j.error_description || j.message || 'تعذر إنشاء الحساب');
  if (j.access_token) setAuth(j, email);
  return j;
}
function signOut() { AUTH = null; jset(LS_AUTH, null); forgetDevice(); try { sessionStorage.removeItem('in') } catch (e) { } location.reload() }
async function checkAccess() {
  if (!CLOUD || !AUTH) return true;
  try {
    const r = await api('/rest/v1/app_access?select=role&email=eq.' + encodeURIComponent(AUTH.email));
    if (!r.ok) { NEEDS_ACCESS = true; return false }
    const a = await r.json();
    NEEDS_ACCESS = !(a && a.length);
  } catch (e) { NEEDS_ACCESS = true; return false }
  return !NEEDS_ACCESS;
}
async function pullDoc() {
  if (!CLOUD || !AUTH) return null;
  try {
    const r = await api('/rest/v1/app_doc?app=eq.' + encodeURIComponent(APP_ID) + '&select=doc,updated_at');
    if (!r.ok) return null;
    const a = await r.json();
    if (a && a.length) { REMOTE_TS = Date.parse(a[0].updated_at) || Date.now(); return a[0].doc }
    REMOTE_TS = 0; return null;
  } catch (e) { return null }
}
async function pushDoc(retry) {
  if (!CLOUD || !AUTH) return;
  if (PUSHING) { DIRTY = true; return }
  PUSHING = true; DIRTY = false;
  try {
    const r = await api('/rest/v1/app_doc?on_conflict=app', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ app: APP_ID, doc: S, updated_at: new Date().toISOString() }]) });
    if (r.ok) { SYNC_MSG = 'ok'; REMOTE_TS = Date.now(); snapshotDaily() }
    else { DIRTY = true; SYNC_MSG = (r.status === 401 || r.status === 403) ? 'auth' : 'err' }
  } catch (e) { DIRTY = true; SYNC_MSG = 'off' }
  PUSHING = false;
  syncBadge();
  if (DIRTY && retry) setTimeout(() => pushDoc(true), 3000);
}
async function snapshotDaily() {
  const last = jget(LS_SNAP, 0);
  if (Date.now() - last < 20 * 3600e3) return;
  jset(LS_SNAP, Date.now());
  try { await api('/rest/v1/app_snapshot', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify([{ app: APP_ID, doc: S }]) }) } catch (e) { }
}
function syncBadge() {
  let b = document.getElementById('syncb');
  const txt = !CLOUD ? '📴 نسخة محلية — البيانات على هذا الجهاز فقط' : (SYNC_MSG === 'err' || SYNC_MSG === 'auth' ? '⚠️ تعذر الحفظ في السحابة — تحقق من الاتصال' : (SYNC_MSG === 'off' ? '📴 بلا اتصال — سيتم الحفظ لاحقًا' : ''));
  if (!txt) { if (b) b.remove(); return }
  if (!b) { b = document.createElement('div'); b.id = 'syncb'; document.body.appendChild(b) }
  b.textContent = txt;
  b.style.cssText = 'position:fixed;bottom:calc(78px + env(safe-area-inset-bottom));inset-inline-start:12px;font-size:12px;background:#000a;color:#fff;padding:6px 10px;border-radius:20px;z-index:7;max-width:80%;line-height:1.4';
}
function toast(m) {
  let t = document.getElementById('tst');
  if (!t) { t = document.createElement('div'); t.id = 'tst'; document.body.appendChild(t) }
  t.textContent = m;
  t.style.cssText = 'position:fixed;bottom:calc(130px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#14213de8;color:#fff;padding:10px 16px;border-radius:14px;z-index:20;font-size:15px;font-weight:700;transition:.3s';
  clearTimeout(window.__tt); window.__tt = setTimeout(() => { t.remove() }, 2200);
}
function noAccess() {
  $('#ov').innerHTML = `<div class="lg"><div class="card"><div style="font-size:52px">🔒</div><h2 style="color:var(--bl2)">الحساب غير مصرّح</h2><p style="color:var(--mut)">الحساب ${esc((AUTH && AUTH.email) || '')} مسجّل لكن ليس له صلاحية على هذا النظام.</p><button class="btn l" style="width:100%" onclick="signOut()">تسجيل الخروج</button></div></div>`;
}
async function refreshFromCloud() {
  if (!CLOUD || !AUTH || DIRTY || PUSHING) return;
  const d = await pullDoc();
  if (d && JSON.stringify(d) !== JSON.stringify(S)) { S = d; try { render() } catch (e) { } }
}


/* ================= app: fund — additions ================= */
const APP_TITLE = 'داعم الشيخ جلال';
const APP_ICON = '💚';

/* ---------- monthly payment grid ---------- */
function payCell(name, m) {
  const ex = S.inc.filter(y => y.name == name && y.m == m), curAmt = sum(ex);
  const n = prompt('مبلغ ' + name + ' — ' + ml(m) + ' (ج)', curAmt || '');
  if (n === null) return;
  if (String(n).trim() === '' || +n === 0) { if (ex.length) { S.inc = S.inc.filter(y => !(y.name == name && y.m == m)); save(); render(); toast('تم الحذف') } return }
  const a = +n; if (!(a > 0)) return;
  if (ex.length) { ex[0].amt = a; S.inc = S.inc.filter(y => y === ex[0] || !(y.name == name && y.m == m)) }
  else S.inc.push({ id: uid(), date: (m === mnow() ? today() : m + '-05'), name: name, amt: a, pay: 'كاش', m: m, note: 'جدول الدفع' });
  save(); render(); toast('تم تسجيل ' + fmt(a) + ' ج');
}
function payGrid() {
  const w = window.innerWidth || 400;
  const n = w >= 720 ? 12 : (w >= 480 ? 6 : 4);
  const ms = months().slice(-n);
  if (!S.mem.length) return '';
  const lab = k => k.slice(5) + '/' + k.slice(2, 4);
  const rows = S.mem.map(m => { const cells = ms.map(k => sum(S.inc.filter(x => x.name == m.name && x.m == k))); return { name: m.name, cells: cells, paid: cells.filter(v => v > 0).length } });
  rows.sort((a, b) => b.paid - a.paid || a.name.localeCompare(b.name, 'ar'));
  const tot = ms.map(k => sum(S.inc.filter(x => x.m == k)));
  const paidAll = rows.filter(r => r.paid).length;
  return `<div class="card tw"><b>🗓 جدول الدفع الشهري</b><p style="color:var(--mut);font-size:15px;margin:6px 0 10px">آخر ${n} شهور • ${paidAll} من ${rows.length} عضو دفعوا • اضغط أي خانة لتسجيل أو تعديل المبلغ.</p>
<table style="font-size:13px;width:100%;table-layout:fixed"><tr><th style="text-align:right;padding:6px 4px;width:40%">العضو</th>${ms.map(k => `<th style="font-size:12px;padding:6px 0">${lab(k)}</th>`).join('')}<th style="font-size:11px;width:9%">شهور</th></tr>
${rows.map(r => `<tr><td style="text-align:right;font-weight:700;padding:8px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.name)}</td>${r.cells.map((v, i) => `<td onclick="payCell(this.dataset.n,this.dataset.m)" data-n="${esc(r.name)}" data-m="${ms[i]}" style="cursor:pointer;padding:8px 0;font-weight:${v ? 700 : 400};color:${v ? 'var(--gr)' : 'var(--mut)'}">${v ? fmt(v) : '—'}</td>`).join('')}<td style="font-weight:700">${r.paid}</td></tr>`).join('')}
<tr><td style="text-align:right;font-weight:800;padding:8px 4px;background:var(--soft)">الإجمالي</td>${tot.map(v => `<td style="font-weight:800;padding:8px 0;background:var(--soft)">${v ? fmt(v) : '—'}</td>`).join('')}<td style="background:var(--soft)"></td></tr></table>
<p style="color:var(--mut);font-size:13px;margin:8px 0 0">${w >= 720 ? '' : 'لعرض شهور أكثر افتح النظام على شاشة أكبر.'}</p></div>`;
}

/* ---------- Excel (CSV) export ---------- */
function dl(name, rows) {
  const csv = '\ufeff' + rows.map(r => r.map(c => { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c }).join(',')).join('\r\n');
  const b = new Blob([csv], { type: 'text/csv;charset=utf-8' }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('تم تنزيل الملف');
}
function csvInc() {
  const rows = [['التاريخ', 'العضو', 'المبلغ', 'طريقة الدفع', 'الشهر', 'ملاحظات']];
  S.inc.slice().sort((a, b) => a.m < b.m ? 1 : -1).forEach(x => rows.push([x.date || '', x.name, x.amt, x.pay || '', x.m || '', x.note || '']));
  dl('الوارد-' + today() + '.csv', rows);
}
function csvExp() {
  const rows = [['التاريخ', 'البند', 'المبلغ', 'الفئة', 'الشهر', 'المستفيد']];
  S.exp.slice().sort((a, b) => a.m < b.m ? 1 : -1).forEach(x => rows.push([x.date || '', x.item, x.amt, x.cat || '', x.m || '', x.who || '']));
  dl('المصروف-' + today() + '.csv', rows);
}
function csvGrid() {
  const ms = months().slice(-12);
  const rows = [['العضو'].concat(ms.map(ml)).concat(['عدد الشهور', 'الإجمالي'])];
  S.mem.forEach(m => { const c = ms.map(k => sum(S.inc.filter(x => x.name == m.name && x.m == k))); rows.push([m.name].concat(c).concat([c.filter(v => v > 0).length, c.reduce((a, b) => a + b, 0)])) });
  rows.push(['الإجمالي'].concat(ms.map(k => sum(S.inc.filter(x => x.m == k)))).concat(['', sum(S.inc)]));
  dl('جدول-الدفع-' + today() + '.csv', rows);
}

/* ---------- wrap views ---------- */
const _vRep = vRep; vRep = function () {
  const base = _vRep(), g = payGrid();
  const anchor = '<div class="card"><b>🧾 المصروفات حسب الفئة</b>';
  const withGrid = (g && base.indexOf(anchor) >= 0) ? base.replace(anchor, g + anchor) : base + g;
  return withGrid + `<div class="card"><b>⬇️ تصدير إلى إكسل</b><div class="row" style="margin-top:10px"><button class="btn g" onclick="csvGrid()">جدول الدفع</button><button class="btn" onclick="csvInc()">الوارد</button><button class="btn l" onclick="csvExp()">المصروف</button></div><p style="color:var(--mut);font-size:14px;margin:8px 0 0">ملف CSV يفتح في إكسل وجوجل شيتس.</p></div>`;
};
const _vSet = vSet; vSet = function () { return _vSet() + cloudCard() };


/* ================= login / load / save / boot ================= */
function openDB() { return Promise.resolve() }

async function load() {
  let local = jget(LS_DOC, null);
  if (CLOUD && AUTH) {
    const ok = await checkAccess();
    const d = ok ? await pullDoc() : null;
    if (d) { S = d }
    else { S = local ? local : JSON.parse(JSON.stringify(SEED)); if (ok && local) setTimeout(() => pushDoc(true), 1500) }
  } else { S = local }
  if (!S) S = JSON.parse(JSON.stringify(SEED));
  if (!S.set) S.set = JSON.parse(JSON.stringify(SEED.set || {}));
}

function save() {
  try { localStorage.setItem(LS_DOC, JSON.stringify(S)) } catch (e) { }
  if (!CLOUD || !AUTH) return;
  DIRTY = true;
  clearTimeout(PUSH_T);
  PUSH_T = setTimeout(() => pushDoc(true), 700);
}

function lg() {
  const up = MODE === 'up';
  $('#ov').innerHTML = `<div class="lg"><div class="card"><div style="font-size:56px">${APP_ICON}</div>
  <h2 style="color:var(--bl2)">${esc(APP_TITLE)}</h2>
  <p style="color:var(--mut);margin:0 0 12px;font-size:15px">${up ? 'أنشئ حسابك، ثم فعّله من لوحة الإدارة' : 'سجّل الدخول لتفتح بياناتك من أي جهاز'}</p>
  <input id="u" type="email" inputmode="email" placeholder="البريد الإلكتروني" autocomplete="username">
  <input id="p" type="password" placeholder="كلمة المرور" autocomplete="current-password">
  <div id="er" style="color:var(--rd);margin-bottom:8px;min-height:20px;font-size:14px"></div>
  <button class="btn" style="width:100%" onclick="login()">${up ? 'إنشاء الحساب' : 'دخول'}</button>
  <div style="margin-top:12px;font-size:15px"><a href="#" onclick="mode('${up ? 'in' : 'up'}');return false" style="color:var(--bl2);font-weight:700">${up ? 'عندي حساب — دخول' : 'إنشاء حساب جديد'}</a>${up ? '' : ' <span style="color:var(--mut)">·</span> <a href="#" onclick="forgot();return false" style="color:var(--mut)">نسيت كلمة المرور</a>'}</div>
  </div></div>`;
}
function mode(m) { MODE = m; lg() }
async function login() {
  const em = ($('#u').value || '').trim().toLowerCase(), pw = $('#p').value || '', er = $('#er');
  if (!em || !pw) { er.textContent = 'اكتب البريد وكلمة المرور'; return }
  er.style.color = 'var(--mut)'; er.textContent = 'جارٍ…';
  try {
    if (MODE === 'up') {
      const j = await signUp(em, pw);
      if (!j.access_token) { er.style.color = 'var(--gr)'; er.textContent = 'تم إنشاء الحساب. راجع بريدك لتأكيده ثم سجّل الدخول.'; MODE = 'in'; return }
    } else { await signIn(em, pw) }
    $('#ov').innerHTML = '';
    await load();
    if (NEEDS_ACCESS) { noAccess(); return }
    render(); syncBadge();
  } catch (e) { er.style.color = 'var(--rd)'; er.textContent = e.message || 'تعذر الدخول' }
}
async function forgot() {
  const em = ($('#u').value || '').trim().toLowerCase(), er = $('#er');
  if (!em) { er.textContent = 'اكتب بريدك أولًا'; return }
  try { await api('/auth/v1/recover', { method: 'POST', body: JSON.stringify({ email: em }) }); er.style.color = 'var(--gr)'; er.textContent = 'لو البريد مسجّل هتوصلك رسالة لتغيير كلمة المرور.' } catch (e) { er.textContent = 'تعذر الإرسال' }
}
function cloudCard() {
  return `<div class="card"><b>☁️ البيانات والحساب</b><p style="color:var(--mut);font-size:15px;margin:6px 0 10px;line-height:1.6">${CLOUD
    ? 'البيانات محفوظة في قاعدة بيانات على الإنترنت، وتفتحها من أي جهاز بعد تسجيل الدخول.' + (AUTH ? '<br>الحساب: ' + esc(AUTH.email) : '')
    : 'نسخة محلية: البيانات على هذا الجهاز فقط. مشتركة بعد ربط قاعدة البيانات.'}</p>${CLOUD && AUTH ? '<button class="btn l" style="width:100%" onclick="signOut()">تسجيل الخروج</button>' : ''}</div>`;
}

(async () => {
  await openDB();
  if (CLOUD) { const ok = await authReady(); if (!ok) { syncBadge(); lg(); return } }
  await load();
  if (CLOUD && NEEDS_ACCESS) { noAccess(); return }
  render();
  syncBadge();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshFromCloud() });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
