'use strict';
const M=Money, $=id=>document.getElementById(id),enc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=M.fmt,cash=M.cash,num=n=>Math.round(n).toLocaleString('en-US'),uid=()=>crypto.randomUUID();
const icons={home:'M3 3h7v8H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 15h7v6H3z',book:'M5 3h14v18l-3-2-4 2-4-2-3 2z M9 8h6M9 12h6',trend:'M4 20V11M10 20V4M16 20V9M22 20V6',people:'M15 21v-2a6 6 0 0 0-12 0v2M9 3a4 4 0 1 0 .01 0M17 4a4 4 0 0 1 0 7M18 14q4 1 4 7',calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h2m4 0h2',bot:'M6 6h12q3 0 3 3v8q0 3-3 3H6q-3 0-3-3V9q0-3 3-3ZM12 3v3M9 11v2m6-2v2M9 16h6M1 11v4m22-4v4',chat:'M20 17a3 3 0 0 1-3 3H8l-5 2V6q0-3 3-3h11q4 0 4 4v7q0 2-1 3ZM8 9h8M8 13h5',down:'M5 9l7 7 7-7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',plus:'M12 5v14M5 12h14',x:'M6 6l12 12M6 18L18 6',edit:'M4 15L16 3l5 5-12 12-6 1zM14 5l5 5',photo:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM4 17l5-5 4 4 3-3 5 5M15 8a1 1 0 1 0 .01 0',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6',wave:'M2 10v4m4-8v12m4-16v20m4-17v14m4-11v8m4-6v4',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',settings:'M9 3l1-2h4l1 3 2 1 3-1 2 4-2 2v4l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-4L2 8l2-4 3 1 2-1Z M12 8a4 4 0 1 0 .01 0',wallet:'M20 8V6H5a2 2 0 0 1 0-4h12v4M3 4v14q0 3 3 3h14v-5M21 10h-5a3 3 0 0 0 0 6h5zM17 13h.1',swap:'M3 7h17l-4-4M21 17H4l4 4',food:'M4 3v7q3 4 6 0V3M7 3v18M19 21V3q-5 1-5 11h5',car:'M3 17v-6l3-7h12l3 7v6H3ZM3 11h18M6 14h1m10 0h1M5 17v3m14-3v3',bag:'M5 7h14l2 14H3ZM9 10V5a3 3 0 1 1 6 0v5',play:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 8l6 4-6 4z',repeat:'M5 6h14l-3-3M19 18H5l3 3M3 9v5M21 15v-5',spark:'M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6M16 5h6',file:'M6 2h8l5 5v15H5V2h1M13 2v6h6M9 13h6m-6 4h4',stop:'M6 6h12v12H6z',search:'M10 3a7 7 0 1 0 .1 0M15 15l6 6',undo:'M9 4L3 10l6 6M3 10h12a6 6 0 0 1 0 12'};
const ico=(n,z=20)=>'<svg aria-hidden="true" width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[n]+'"/></svg>';
const btn=(a,s,n='',c='',v='')=>'<button type="button" data-act="'+a+'" data-id="'+enc(v)+'" class="'+c+'">'+(n?ico(n):'')+s+'</button>',option=(v,s,t=v)=>'<option value="'+enc(v)+'" '+(v===s?'selected':'')+'>'+enc(t)+'</option>';
const pages={home:['帳本總覽','home'],ledger:['收支明細','book'],report:['統計分析','trend'],dues:['代墊報帳','people'],subs:['固定支出','repeat'],ask:['對話查帳','chat']};
const prefix='voiceledger.v1.',endpoint='https://script.google.com/macros/s/AKfycbx-Tlkqruk9gZkDpuGdYtiuLtZYPV-DnzpIU7-0O9YNX8N6vT-UdKZ2SeihiGOcDEND/exec'; // 自有 Apps Script 部署網址，禁止存入 API 金鑰
let demo=true,book,period='month',cursor=M.today(),page='home',filter='',search='',drafts=[],question='',undo=null,backPage='',busy=false,media,rec,ctx,anim,activeTicket=0,remoteVerified=false,sessionMode='local';
const current=()=>M.today(),modekey=()=>prefix+(demo?'sample':'personal');
const baseBook=()=>({rows:[],limit:18000,rates:{},prefs:{},ignored:[]});
function seeds(){
 let b=baseBook(),t=current(),i=1;
 function push(days,name,amount,store='',attrs={}){
  let kind=attrs.kind||'支出';b.rows.push({...M.fresh(M.add(t,-days)),id:'s'+i++,name,store,amount,source:['語音','照片','文字'][i%3],cat:M.category(name,kind),...attrs})
 }
 push(0,'冰拿鐵',85,'巷口咖啡');push(0,'雞腿便當',120,'校園餐廳');push(4,'火鍋聚餐',1200,'暖鍋',{group:4,people:'阿哲、小安、小宇'});push(1,'捷運加值',500,'捷運站');push(2,'辦公開會計程車',360,'台灣大車隊',{business:true});
 push(2,'晚餐外送',218,'Uber Eats');push(2,'慢跑鞋',1850,'運動用品店');push(3,'外帶咖啡',75,'巷口咖啡');push(3,'薪水',32500,'',{kind:'收入'});push(4,'電影票',320,'電影院');push(5,'衛生紙',179,'超市');push(5,'Netflix',290,'Netflix',{monthly:true});push(6,'書籍',580,'校園書局');push(6,'早餐',85);
 const pattern=[['牛肉麵',145],['公車',30],['下午茶',155],['手機架',350],['晚餐外送',280],['加油',670],['家教費',1500],['早餐',85],['咖啡',95],['電影票',315],['洗衣精',215],['文具',108],['晚餐',185],['捷運',55],['包包',980],['便當',110],['食材',360]];
 for(let d=7;d<63;d++){let [name,n]=pattern[(d+1)%17];push(d,name,n,'',name==='家教費'?{kind:'收入'}:{});if(d%3===1)push(d,'午餐',120);if(d%7===0)push(d,'咖啡',70)}
 for(let j=1;j<=2;j++){let k=M.month(t,-j);push(0,'Netflix',290,'Netflix',{date:k.slice(0,8)+'12',monthly:true});push(0,'薪水',32500,'',{date:k.slice(0,8)+'01',kind:'收入'})}
 push(0,'Spotify',149,'Spotify',{date:M.add(t,-2),monthly:true});
 return b
}
function load(){
 try{let v=localStorage.getItem(modekey());book=v?JSON.parse(v):demo?seeds():baseBook();if(!v)persist()}catch{book=demo?seeds():baseBook();notify('瀏覽器無法使用本機儲存，請開放儲存權限後再記帳。')}
}
function persist(){localStorage.setItem(modekey(),JSON.stringify(book))}
function change(fn){
 let old=structuredClone(book);try{fn();persist();undo=old;return true}catch(err){book=old;notify('未儲存。請確認瀏覽器儲存空間或資料格式。');return false}
}
let timer;
function notify(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,4300)}
function warn(s){let el=$('warn');if(!el)return notify(s);el.textContent=s;el.hidden=!s;if(s)el.scrollIntoView({block:'nearest'})}
function modal(title,html,wide=false){
 $('ptitle').textContent=title;$('body').innerHTML=html+'<div id="warn" role="alert" hidden></div>';$('panel').classList.toggle('wide',wide);
 if(!$('panel').open)$('panel').showModal();$('panel').scrollTop=0;$('body').scrollTop=0
}
function close(){++activeTicket;stopAudio(true);busy=false;$('panel').close();$('body').innerHTML='';drafts=[]}
function go(k){if(location.hash==='#'+k)render();else location.hash=k}
const range=()=>period==='month'?[M.start(cursor),M.end(cursor)]:[M.week(cursor),M.add(M.week(cursor),6)];
const short=d=>d.slice(5).replace('-','/'),dtTitle=()=>period==='month'?cursor.slice(0,4)+' 年 '+Number(cursor.slice(5,7))+' 月':short(range()[0])+' – '+short(range()[1]);
function tools(){return '<div class="period"><div class="seg">'+btn('month','月','',''+(period==='month'?'on':''))+btn('week','週','',period==='week'?'on':'')+'</div><div class="pager"><button data-act="prev" aria-label="上期">'+ico('left',16)+'</button><button data-act="now" title="回到現在">'+dtTitle()+'</button><button data-act="next" aria-label="下期">'+ico('right',16)+'</button></div></div>'}
function hero(){
 return '<section class="hero"><canvas id="wave" aria-hidden="true"></canvas><div class="say"><div class="eyebrow">'+ico('wave',19)+' 語音快速記帳</div><h2>今天花了什麼？</h2><p>試著說「午餐 120 元，咖啡 65 元」</p><div class="actions">'+btn('photo','拍照上傳','photo')+btn('sound','匯入錄音','wave')+btn('write','文字記帳','edit')+'</div></div><div class="voice"><button class="orb" data-act="record" aria-label="開始錄音">'+ico('mic',44)+'</button><button data-act="record" class="miclabel">點擊開始錄音</button></div></section>'
}
function waves(){
 let c=$('wave');if(!c)return;let width=c.clientWidth,h=c.clientHeight,dpr=Math.min(2,devicePixelRatio);if(!width||!h)return;
 c.width=width*dpr;c.height=h*dpr;let g=c.getContext('2d');g.scale(dpr,dpr);
 let center=width*(width<560?.745:.765),mid=h*(width<560?.45:.47),wide=width<560?width*.45:width*.34;
 for(let j=0;j<2;j++)for(let n=0;n<28;n++){
  let r=n/27,gr=g.createLinearGradient(center-wide,0,width,0);
  gr.addColorStop(0,'rgba(116,170,255,0)');gr.addColorStop(.21,'rgba(90,189,255,.21)');gr.addColorStop(.44,'rgba(94,193,255,.68)');gr.addColorStop(.68,'rgba(170,155,255,.72)');gr.addColorStop(.85,'rgba(251,152,255,.7)');gr.addColorStop(1,'rgba(169,146,255,.18)');
  g.strokeStyle=gr;g.globalAlpha=j?.38:.54;g.lineWidth=.85;g.beginPath();
  for(let x=center-wide;x<=width+2;x+=1.3){let u=(x-center)/wide,y=mid+Math.sin(u*8+r*1.5+j*2.1)*Math.exp(-u*u*2.4)*h*(.13+.165*r)+Math.sin(12*u+3*r+j)*h*.06;g.lineTo(x,y)}g.stroke()
 }
}
function trend(rs){
 let [a,b]=range(),stop=b>current()&&a<=current()?current():b,days=[];for(let d=a;d<=stop;d=M.add(d,1))days.push(d);
 let v=days.map(d=>M.spend(rs.filter(x=>x.date===d))),max=Math.max(100,...v),scale=Math.ceil(max/(max>900?500:100))*(max>900?500:100),W=560,H=134;
 let points=v.map((y,i)=>[48+(days.length>1?i/(days.length-1):.5)*W,10+H-H*y/scale]),path='M'+points.map(p=>p.join(',')).join(' L');
 let labels=[...new Set([0,...[1,2,3,4,5,6].map(i=>Math.round((days.length-1)*i/6))])];
 return '<svg class="line" viewBox="0 0 630 182" role="img" aria-label="每日支出，最高 '+fmt(Math.max(...v))+'"><defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5963FF" stop-opacity=".28"/><stop offset="1" stop-color="#5963FF" stop-opacity=".015"/></linearGradient></defs>'+
 [0,.5,1].map(n=>'<path d="M48 '+(10+H*n)+'h560" stroke="#e5e9f3" stroke-dasharray="4 4"/><text y="'+(15+H*n)+'" x="40" text-anchor="end">'+num((1-n)*scale)+'</text>').join('')+
 '<path d="'+path+' L'+points.at(-1)[0]+' 144L'+points[0][0]+' 144Z" fill="url(#shade)"/><path d="'+path+'" fill="none" stroke="#545bff" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"/>'+
 points.map(([x,y],i)=>'<g data-act="day" data-id="'+days[i]+'"><circle cx="'+x+'" cy="'+y+'" r="5" fill="#545bff" stroke="white" stroke-width="2" opacity="'+(i===points.length-1||v[i]===Math.max(...v)?1:0)+'"/><rect x="'+(x-9)+'" y="4" width="18" height="144" fill="transparent"><title>'+short(days[i])+'　'+fmt(v[i])+'</title></rect></g>').join('')+
 labels.map(i=>'<text x="'+points[i][0]+'" y="172" text-anchor="middle">'+(+days[i].slice(-2))+'日</text>').join('')+'</svg>'
}
function donut(rs){
 let data=M.stats(rs),total=M.spend(rs),n=0;
 if(data.length>5)data=[...data.slice(0,4),{name:'其餘',value:M.sum(data.slice(4),x=>x.value),color:'#adb5cc'}];
 let stops=data.map(o=>{let a=n;n+=100*o.value/total;return o.color+' '+a+'% '+Math.max(a,n-.55)+'%, white '+Math.max(a,n-.55)+'% '+n+'%'}).join(',');
 return '<div class="ringwrap"><div class="ring" style="background:'+(data.length?'conic-gradient('+stops+')':'#e9ebf3')+'"><div><small>'+(data[0]?.name||'支出')+'</small><b>'+(total?Math.round(data[0].value*100/total):0)+'%</b></div></div><div class="legend">'+(data.length?data.map(o=>'<button data-act="cat" data-id="'+o.name+'"><i style="background:'+o.color+'"></i>'+o.name+'<b>'+num(o.value)+'</b></button>').join(''):'本期還沒有支出')+'</div></div>'
}
const sorted=rs=>[...rs].sort((a,b)=>b.date.localeCompare(a.date));
function records(rs,empty='還沒有符合的紀錄'){
 return rs.length?rs.map(x=>{let i=M.expense.indexOf(x.cat),c=M.palette[i]||'#1ba582',n=['food','car','bag','bag','play','home','book','plus','repeat','wallet'][i]||'wallet';
 return '<button class="row" data-act="detail" data-id="'+enc(x.id)+'"><span class="ci" style="background:'+c+'18;color:'+c+'">'+ico(n)+'</span><span class="rname"><b>'+enc(x.name)+'</b><small>'+short(x.date)+'　'+enc(x.cat)+(x.store?' · '+enc(x.store):'')+'</small></span><small class="src">'+enc(x.source)+'</small><span class="money '+(i<0?'green':'')+'">'+(x.kind==='收入'?'+':M.mine(x)?'−':'')+'$'+num(x.kind==='收入'?M.net(x):M.mine(x))+(M.owed(x)?'<small>待收 $'+num(M.owed(x))+'</small>':x.returned?'<small>已退 $'+num(x.returned)+'</small>':'')+'</span>'+ico('right',16)+'</button>'
 }).join(''):'<div class="empty">'+ico('book',27)+'<p>'+enc(empty)+'</p>'+btn('write','記一筆','plus','soft')+'</div>'
}
function overview(rs){
 let cost=M.spend(rs),income=M.earn(rs),left=income-cost,stats=M.stats(rs);
 return '<div class="sectiontop"><h2>'+(period==='month'?'每月':'每週')+'收支</h2>'+tools()+'</div><div class="split"><section class="card"><div class="metrics">'+[['總支出',cost],['總收入',income],['結餘',left]].map(([k,n],i)=>'<div><small>'+k+'</small><strong class="'+(i===1?'green':'')+'">'+(n<0?'−':'')+'$'+num(Math.abs(n))+'</strong></div>').join('')+'</div>'+trend(rs)+'</section><section class="card cat"><div class="between"><h3>支出分類</h3>'+btn('report','查看分析','right','link')+'</div>'+donut(rs)+'<div class="catnote">'+(stats.length?'最大支出為'+stats[0].name+'，共 '+fmt(stats[0].value):'新增支出後顯示分類比例')+'</div></section></div>'
}
function bud(){
 let bd=M.budget(book.rows,cursor,book.limit),per=Math.round(bd.used*100/bd.limit);
 return '<section class="card budget"><div class="between"><h3>'+Number(cursor.slice(5,7))+' 月預算</h3>'+btn('settings','調整','edit','link')+'</div><p class="dim">'+(bd.balance<0?'已超支':'還能花')+'</p><b class="big '+(bd.balance<0?'red':'')+'">'+cash(Math.abs(bd.balance))+'</b><div class="meter"><div style="width:'+Math.min(100,per)+'%;background:'+(per>100?'#e54d70':per>80?'#ff9452':'')+'"></div></div><div class="between"><small>已用 '+per+'%</small><small>預算 '+cash(bd.limit)+'</small></div><div class="estimate"><span>預估月底支出</span><b>'+(bd.predict===null?'尚無預測':cash(bd.predict))+'</b></div><div class="between"><span>明起每日可用</span><b>'+(bd.per===null||!bd.elapsed?'—':cash(bd.per))+'</b></div></section>'
}


function render(){
 page=Object.keys(pages).find(k=>location.hash==='#'+k)||'home';let rs=sorted(M.inside(book.rows,range()));
 $('heading').textContent=pages[page][0];
 $('nav').innerHTML=Object.entries(pages).map(([k,[title,n]])=>'<a href="#'+k+'" class="'+(k===page?'current':'')+'"'+(k===page?' aria-current="page"':'')+'>'+ico(n)+'<span>'+title+'</span></a>').join('')+'<div class="railtools">'+btn('export','匯出帳本','download')+btn('settings','帳本設定','settings')+'</div>';
 $('mode').innerHTML='<i></i>'+(demo?'示範帳本':'私人帳本')+ico('down',16);$('switch').innerHTML=ico('swap')+'切換至'+(demo?'私人':'示範')+'帳本';
 $('quick').setAttribute('aria-label','新增紀錄');$('quick').innerHTML=ico('plus')+'新增紀錄';
 let main='';
 if(page==='home')main=hero()+overview(rs)+'<div class="split lower"><section class="card"><div class="between"><h3>最近紀錄</h3>'+btn('ledger','全部明細','right','link')+'</div>'+records(rs.slice(0,5))+'</section>'+bud()+'</div>';
 if(page==='ledger')main='<div class="sectiontop">'+tools()+btn('export','匯出 Excel','download','outline')+'</div><section class="card"><div class="filters"><input id="search" type="search" placeholder="搜尋品名、店家或備註" value="'+enc(search)+'"><select id="filter">'+['全部','收入','支出',...M.expense].map(c=>option(c,filter||'全部')).join('')+'</select>'+btn('all','所有日期','','soft')+'</div><div id="results"></div></section>';
 if(page==='report'){
   let dayCosts=new Map();for(const r of rs)dayCosts.set(r.date,(dayCosts.get(r.date)||0)+M.mine(r));let peak=Math.max(1,...dayCosts.values());let st=M.stats(rs),cost=M.spend(rs),y=range()[0],days=b=>Math.max(1,Math.round((M.dt(b)-M.dt(y))/86400000)+1);
   let a=days([range()[1],current()].sort()[0]),total=M.sum(book.rows,M.owed);
   main=overview(rs)+'<div class="split lower"><section class="card"><h3>每天花了多少？</h3><p class="dim">期間日均 '+fmt(cost/a)+'，依個人負擔金額統計。</p><div class="heat">'+Array.from({length:days(range()[1])},(_,i)=>M.add(y,i)).map(d=>{
   let v=dayCosts.get(d)||0,p=v/peak;
   return '<button data-act="day" data-id="'+d+'" style="background:rgba(80,83,245,'+(.045+.9*p)+');color:'+(p>.53?'white':'#293356')+'"><small>'+short(d)+'</small><b>'+num(v)+'</b></button>'}).join('')+'</div></section>'+bud()+'</div><section class="card lower"><h3>分類明細</h3>'+st.map(o=>'<button data-act="cat" data-id="'+o.name+'" class="row">'+o.name+'<span class="meter"><div style="width:'+100*o.value/cost+'%;background:'+o.color+'"></div></span>'+Math.round(o.value/cost*100)+'%　'+cash(o.value)+'</button>').join('')+'<p class="dim">本期付款 '+fmt(M.sum(rs.filter(x=>x.kind==='支出'),M.net))+'，個人負擔 '+fmt(cost)+'。全部期間仍有 '+fmt(total)+' 待收回。</p></section>'
 }
 if(page==='dues'){
 let open=book.rows.filter(x=>M.owed(x)>0),done=book.rows.filter(x=>M.due(x)&&!M.owed(x));
 main='<div class="sectiontop"><h2>待收回 '+cash(M.sum(open,M.owed))+'</h2>'+btn('advance','新增代墊','plus','primary')+'</div><div class="twin">'+['朋友代墊','公司報帳'].map((k,i)=>{let list=open.filter(x=>!!x.business===!!i);return '<section class="card"><h3>'+k+'</h3><p class="big">'+cash(M.sum(list,M.owed))+'</p>'+list.map(x=>'<div class="subrow"><button class="flat" data-act="detail" data-id="'+enc(x.id)+'">'+enc(x.name)+' '+cash(M.owed(x))+'<small>'+x.date+' · '+enc(x.people|| (i?'公司':x.group+' 人平分'))+'</small></button>'+btn('collect',i?'報銷':'收款','','soft',x.id)+'</div>').join('')+(!list.length?'<p class="dim">目前沒有待收款。</p>':'')+'</section>'}).join('')+'</div><section class="card lower"><h3>已結清</h3>'+(done.length?records(done):'<p class="dim">收回款項後，紀錄會移到這裡。</p>')+'</section>'
 }
 if(page==='subs'){
 let list=M.subscriptions(book.rows).filter(t=>!book.ignored.includes(t.x.id));
 main='<div class="sectiontop"><h2>每月約 '+cash(M.sum(list,t=>M.mine(t.x)))+'</h2>'+btn('subscribe','新增固定支出','plus','primary')+'</div><section class="card"><h3>每月扣款與疑似訂閱</h3><p class="dim">依最後一筆月繳紀錄推算。連續兩月同店、同額且日期接近的支出列為候選，確認前不會自動扣款。</p>'+list.map(({x,next,guess})=>'<div class="subrow"><button class="flat" data-act="detail" data-id="'+enc(x.id)+'">'+enc(x.name)+'　'+cash(M.mine(x))+'<small>'+(guess?'可能重複 · ':'')+'預計 '+next+(next<current()?' · 請核對是否續訂':'')+'</small></button><div class="actions">'+btn('renew','登記續訂','','soft',x.id)+btn('ignore','忽略','','outline',x.id)+'</div></div>').join('')+(!list.length?'<p>目前沒有固定支出。</p>':'')+(book.ignored.length?btn('unignore','恢復已忽略項目','','outline'):'')+'</section>'
 }
 if(page==='ask')main='<section class="card askcard"><div class="askicon">'+ico('spark',28)+'</div><h2>想查哪一筆？</h2><p class="dim">可以查支出，也能說「剛剛那筆咖啡改成 80 元」。修改前會請你確認。</p><div class="chips">'+['這個月為什麼花這麼多錢？','我平均每天花多少？','本月外送比上個月多多少？','每天少喝一杯 65 元咖啡，一年省多少？','還有哪些朋友欠我錢？','月底會不會超支？','本週咖啡花多少？','本月收入多少？'].map(q=>btn('prompt',q,'','chip',q)).join('')+'</div><form id="askform"><input id="query" placeholder="輸入問題或修改指令" maxlength="240" required><button aria-label="語音輸入" type="button" class="soft" data-act="record">'+ico('mic')+'</button><button class="primary">送出</button></form>'+cloudSwitch()+'<div id="answer"></div></section>';
 $('screen').innerHTML=main;
 if(page==='home')waves();if(page==='ledger')listRows();if(page==='ask'&&question)answer(question);
}
let allDates=false;
function listRows(){
 let rows=sorted((allDates?book.rows:M.inside(book.rows,range())).filter(x=>(!filter||filter==='全部'||[x.cat,x.kind].includes(filter))&&M.norm(x.name+x.store+x.note+x.people+x.date+x.proof).includes(M.norm(search))));
 $('results').innerHTML='<div class="between count"><small>'+(allDates?'全部日期':dtTitle())+' · '+rows.length+' 筆</small><small>支出 '+cash(M.spend(rows))+'　收入 '+cash(M.earn(rows))+'</small></div>'+records(rows);
}
function answer(q,plan){
 question=q;let a=M.ask(q,book.rows,book.limit,current(),{...plan,ignored:book.ignored});
 let t='<div class="reply">'+enc(q)+'<h3>'+enc(a.text)+'</h3></div>'+(a.rows.length?records(a.rows):'');
 if(page==='ask'&&!$('panel').open){$('answer').innerHTML=t;$('query').value=q}else modal('查帳結果',t)
}
const pick=id=>book.rows.find(x=>x.id===id);
function detail(x){
 if(!x)return;let isIncome=x.kind==='收入',li=[['交易日期',x.date],['商品分類',x.cat],['店家',x.store],['付款金額',x.currency==='TWD'?cash(M.gross(x)):x.amount+' '+x.currency+' × '+x.rate+' = '+cash(M.gross(x))],['退款',x.returned?cash(x.returned):''],['分攤方式',x.business?'公司全額報帳':x.group>1?x.group+' 人平分，含自己':''],['代墊對象',x.people],['已收回',x.collected?cash(x.collected):''],['仍待收',M.owed(x)?cash(M.owed(x)):''],['憑證號碼',x.proof],['備註',x.note],['來源',x.source]];
 modal('交易明細','<h2>'+enc(x.name)+'</h2><p class="big">'+(isIncome?'收入 ':'個人支出 ')+cash(isIncome?M.net(x):M.mine(x))+'</p>'+li.filter(([,v])=>v).map(([k,v])=>'<div class="lineitem"><small>'+(isIncome&&k==='付款金額'?'入帳金額':k)+'</small><b>'+enc(v)+'</b></div>').join('')+'<div class="foot">'+btn('remove','刪除','','danger',x.id)+(M.owed(x)?btn('collect','收款','','soft',x.id):'')+(!isIncome&&M.net(x)?btn('refund','退款','','soft',x.id):'')+btn('edit','修改','edit','primary',x.id)+'</div>')
}
let draftWarn='',expected=null,expCur='TWD',pendingRaw='',dupDecisions={};
function startDraft(rows,msg='',total=null,cur='TWD',transcript=''){
 drafts=structuredClone(rows);draftWarn=msg;expected=total;expCur=cur;pendingRaw=transcript;dupDecisions={};review()
}
const field=(name,key,val,type='text',extra='')=>'<label>'+name+'<input data-k="'+key+'" type="'+type+'" value="'+enc(val)+'" '+extra+'></label>';
function review(){
 let multi=drafts.length>1,scroll=$('panel').open&&$('body').querySelector('.draft')?$('body').scrollTop:0;
 let html=(pendingRaw?'<details><summary>查看原文或逐字稿</summary><p>'+enc(pendingRaw)+'</p></details>':'')+(draftWarn?'<p class="warning">'+enc(draftWarn)+'</p>':'')+(expected!==null?'<label>整張收據的折後實付（'+expCur+'）<input type="number" min="0" step="any" id="expected" value="'+expected+'"></label>':'');
 drafts.forEach((x,i)=>{
 const inc=x.kind==='收入',group=x.group>1,opts=inc?M.income:M.expense;
 html+='<section class="draft" data-i="'+i+'"><div class="between"><div class="seg">'+['支出','收入'].map(k=>btn('kind',k,'',x.kind===k?'on':'',i+'-'+k)).join('')+'</div><small>'+enc(x.source)+' '+(i+1)+' / '+drafts.length+'</small>'+(multi?btn('drop','','x','square',i):'')+'</div><div class="inputs">'+field('品項','name',x.name,'text','maxlength="72" placeholder="例如 午餐"')+field('金額','amount',x.amount||'','number','min="0" step="any" placeholder="請補金額"')+'<label>分類<select data-k="cat">'+opts.map(k=>option(k,x.cat)).join('')+'</select></label>'+field('日期','date',x.date,'date')+'</div>';
 if(!inc){
 html+=(x.askSplit?'<p class="warning">這是你自己的費用，還是先替大家付款？</p><div class="follow"><input id="follow'+i+'" placeholder="例如 四個人平分，我先付"><button class="soft" data-act="follow" data-id="'+i+'">回答</button></div>':'')+'<div class="chips">'+['自己付','多人分攤','公司報帳'].map((s,j)=>btn('allocation',s,'',!x.askSplit&&j===(x.business?2:group?1:0)?'chip selected':'chip',i+'-'+j)).join('')+'</div>';
 if(group||x.business)html+='<div class="inputs">'+(group?field('總人數（含自己）','group',x.group,'number','min="2" max="100"'):'')+field(x.business?'報帳單位':'代墊對象','people',x.people)+'</div>';
 }
 html+='<details '+(x.currency!=='TWD'||x.note||x.monthly||x.proof?'open':'')+'><summary>店家、幣別、憑證與備註</summary><div class="inputs">'+field('店家','store',x.store)+'<label>幣別<select data-k="currency">'+M.units.map(k=>option(k,x.currency)).join('')+'</select></label>'+(x.currency==='TWD'?'':field('每單位折合台幣','rate',x.rate||'','number','step="any" min="0" placeholder="請輸入實際匯率"'))+field('憑證號碼','proof',x.proof)+field('備註','note',x.note)+'</div>'+(!inc?'<label class="check"><input type="checkbox" data-k="monthly" '+(x.monthly?'checked':'')+'>每月固定支出</label>':'')+'</details><div id="calc'+i+'" class="calc"></div><div id="dup'+i+'"></div></section>'
 });
 html+='<div class="foot">'+btn('more','再加一筆','plus','soft')+btn('save','確認入帳','','primary')+'</div>';
 modal(drafts.some(x=>x.id)?'確認修改':'核對 '+drafts.length+' 筆紀錄',html,true);drafts.forEach((_,i)=>calc(i));$('body').scrollTop=scroll
}
function dup(x,i){return M.duplicate(x,[...book.rows,...drafts.slice(0,i).map((r,j)=>({...r,id:'~'+j}))])}
function calc(i){
 let x=drafts[i],e=M.check(x),d=!e&&dup(x,i);
 $('calc'+i).innerHTML=e?'<span class="red">'+enc(e)+'</span>':(x.kind==='收入'?'收入 '+cash(M.net(x)):'個人支出 '+cash(M.mine(x))+(M.due(x)?'　待收回 '+cash(M.owed(x)):'')+(x.group>1&&M.net(x)%x.group?'（尾差由自己多付）':''));
 $('dup'+i).innerHTML=d?'<div class="warning">可能重複　'+enc(d.name)+' '+cash(M.gross(d))+'（'+enc(d.source)+'）<div class="chips">'+btn('dupKeep','確定是另一筆','','chip '+(dupDecisions[i]==='keep'?'selected':''),i)+(d.id.startsWith('~')||x.id?'':btn('merge','補到原紀錄','','chip '+(dupDecisions[i]===d.id?'selected':''),i))+btn('skip','跳過這筆','','chip',i)+'</div></div>':'';
}
function save(){
 if(!drafts.length)return;
 for(let [i,x] of drafts.entries()){
   let e=M.check(x);if(e)return warn('第 '+(i+1)+' 筆　'+e);
   if(x.askSplit)return warn('第 '+(i+1)+' 筆請確認付款方式。');
   let d=dup(x,i);if(d&&dupDecisions[i]!=='keep'&&dupDecisions[i]!==d.id)return warn('第 '+(i+1)+' 筆疑似重複，請選擇處理方式。')
 }
 if(expected!==null&&(drafts.some(x=>x.currency!==expCur)||Math.abs(M.sum(drafts,x=>x.amount)-expected)>.005))return warn('明細合計與收據實付不符，請先對照原圖確認金額與幣別。');
 let focus=drafts[0].date,count=drafts.length;
 if(change(()=>{
  for(let [i,x] of drafts.entries()){
   x.name=x.name.trim();x.askSplit=false;
   let prev=dupDecisions[i]&&dupDecisions[i]!=='keep'?pick(dupDecisions[i]):null;
   if(prev){prev.proof=x.proof||prev.proof;prev.store=x.store||prev.store;prev.note=[prev.note,'核對'+x.source+'：'+x.name].filter(Boolean).join(' ');prev.source=Array.from(new Set([...prev.source.split('＋'),x.source])).join('＋');continue}
   if(x.currency!=='TWD')book.rates[x.currency]=x.rate;
   M.learn(x,book.prefs);if(x.id){book.rows[book.rows.findIndex(t=>t.id===x.id)]=structuredClone(x)}else book.rows.unshift({...x,id:uid()})
  }
 })){cursor=focus;close();allDates=false;search=filter='';question='';render();notify((demo?'示範帳本':'私人帳本')+'已更新 '+count+' 筆。')}
}
function adjust(action,x,amount=0){
 let max=action==='collect'?M.owed(x):M.net(x),label=action==='collect'?'收回代墊':'登記退款';
 if(action==='remove')return modal('刪除紀錄','<p>刪除「'+enc(x.name)+'」'+cash(M.gross(x))+'？這會一起移除相關款項。</p><div class="foot">'+btn('close','取消','','outline')+btn('erase','確認刪除','','danger',x.id)+'</div>');
 if(!max)return notify('這筆已結清。');
 modal(label,'<h3>'+enc(x.name)+'</h3><p>可處理 '+fmt(max)+'。'+(action==='refund'?'退款會沖減原消費及分攤金額。':'收款會減少應收，不會列為收入。')+'</p><label>本次金額（新台幣）<input type="number" min="1" max="'+max+'" id="value" value="'+(amount||max)+'"></label><div class="foot">'+btn('apply','確認'+label,'','primary',action+'|'+x.id)+'</div>')
}
function editByText(cmd){
 let m=M.matches(cmd,book.rows);
 if(!m.length)return modal('找不到符合的紀錄','<p>請確認日期、品名或店名。沒有變更任何資料。</p>'+btn('write','重新輸入','','primary'));
 function act(x){if(cmd.action==='edit'){let y={...x};if(cmd.val)y.amount=cmd.val;if(cmd.cat&&(y.kind==='收入'?M.income:M.expense).includes(cmd.cat))y.cat=cmd.cat;
 if(cmd.biz){y.business=true;y.group=1}startDraft([y],'原紀錄為 '+x.name+'，'+x.amount+' '+x.currency+'，'+x.cat+'。請核對後儲存。')}
 else adjust(cmd.action,x,cmd.val)}
 if(m.length===1)return act(m[0]);modal('要處理哪一筆？',records(m));$('body').querySelectorAll('.row').forEach(b=>{b.removeAttribute('data-act');b.onclick=()=>act(pick(b.dataset.id))})
}


function cloudSwitch(){return endpoint?'<label class="check"><input type="checkbox" id="cloud">用 Gemini 解析這句話（僅傳文字）</label>':''}
const sampleScript='早餐蛋餅四十五元，奶茶二十五元。昨天跟朋友吃火鍋一千兩百元，四個人平分，我先付的。';
function writeBox(text=''){
 modal('用一句話記帳','<p class="dim">支援多筆消費、收入、查帳與修改。</p><textarea rows="4" id="words" maxlength="620" placeholder="例：今天吃早餐 60 元，昨天加油 500 元">'+enc(text)+'</textarea><div class="chips">'+['蛋餅 45 元、奶茶 25 元，昨天加油 500 元','跟朋友吃飯花了 1200 元','收到薪水 32000 元','剛剛那筆火鍋改成 1080 元','昨天的捷運加值可以報帳','本月咖啡花多少？'].map(t=>btn('fill',t,'','chip',t)).join('')+'</div>'+cloudSwitch()+'<div class="foot">'+btn('process','解析內容','spark','primary')+'</div>');$('words').focus()
}
function audioExample(){
 modal('試聽語音記帳','<audio controls preload="metadata" src="sample.wav"></audio><p class="dim">合成語音範例。下方預填逐字稿，可自由修改，本機會重新解析。</p><textarea id="words" rows="4">'+sampleScript+'</textarea><div class="foot">'+btn('parseDemo','解析這段話','wave','primary')+'</div>')
}
function commandLocal(q,src='文字'){
 let cmd=M.command(q);
 if(cmd)return editByText(cmd);
 if(/花多少|多少錢|多少元|多少|欠我|還沒還|待收|預算|月底|一年.*省|最多|平均(?!分|[0-9])|比上|查詢|查帳|查一下|為什麼|[？?]/.test(q))return answer(q);
 let data=M.parse(q,current(),book.prefs,book.rates);if(!data.rows.length)return writeBox(q);
 if(data.rows.length>30)return warn('一次最多 30 筆，請分段輸入。');
 for(let x of data.rows)x.source=src;
 startDraft(data.rows,data.warning,null,'TWD',q)
}
function normalizeCloud(data,src){
 if(!data||typeof data!=='object')throw Error('雲端沒有回傳可讀資料。');
 if(data.error)throw Error(String(data.error).slice(0,160));
 let text=String(data.transcript||'').slice(0,620);
 if(src!=='照片'&&(data.action==='change'||M.command(text))){
   let cmd=M.command(text);if(!cmd)throw Error('請說明要修改的紀錄、日期與金額。');
   return editByText(cmd)
 }
 if(src!=='照片'&&data.action==='query'){
   if(!text)throw Error('沒有聽清楚問題。');
   return answer(text,{period:['本月','本週','上週','上月','昨天','今天'].includes(data.period)?data.period:'本月',cat:M.expense.includes(data.category)?data.category:'',keyword:String(data.keyword||'').slice(0,35)})
 }
 if(!Array.isArray(data.items)||!data.items.length||data.items.length>30)throw Error('讀不到交易，請補充日期、品名與金額。');
 let rows=data.items.map(t=>{
   let name=String(t.name||'').slice(0,72),kind=t.kind==='收入'?'收入':'支出',store=String(t.store||'').slice(0,48),currency=M.units.includes(t.currency)?t.currency:'TWD';
   let cat=book.prefs[kind+':'+M.norm(store)+'/'+M.norm(name)]||book.prefs[kind+':/'+M.norm(name)]||((kind==='支出'?M.expense:M.income).includes(t.category)?t.category:M.category(name,kind,book.prefs,store));
   return {...M.fresh(M.valid(t.date)?t.date:current()),source:src,name,store,kind,cat,amount:Number(t.amount)||0,currency,rate:currency==='TWD'?1:book.rates[currency]||0,proof:String(t.invoice||'').slice(0,42),askSplit:t.askSplit===true&&kind==='支出',group:kind==='支出'&&Number(t.group)>1?+t.group:1,business:kind==='支出'&&t.business===true,itemized:(src==='照片'||src==='範例收據')&&data.items.length>1}
 });
 let note=String(data.warning||'').slice(0,150),total=null,currency=rows[0].currency;
 if(src==='照片'||src==='範例收據'){
   total=data.paid>0?Number(data.paid):null;
   const discount=Number(data.discount)||0,original=M.sum(rows,x=>x.amount);
   if(total!==null&&discount>0&&original>0&&Math.abs(original-discount-total)<.005&&rows.every(x=>x.currency===currency)){
    let scale=['TWD','JPY','KRW'].includes(currency)?1:100,values=rows.map(x=>x.amount*total*scale/original),floors=values.map(v=>Math.floor(v)),delta=Math.round(total*scale)-M.sum(floors);
    let order=values.map((v,i)=>[i,v-floors[i]]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<delta;i++)floors[order[i][0]]++;
    rows.forEach((x,i)=>{x.amount=floors[i]/scale});note+=' 已依原價比例分攤折扣 '+discount+' '+currency+'。'
   }
   if(!total)note+=' 未辨識出實付總額，請逐項對照憑證。'
 }
 startDraft(rows,note,total,currency,text)
}
async function requestCloud(payload,src){
 if(!endpoint)return infoCloud();
 if(busy)return;busy=true;let seq=++activeTicket;
 modal('正在辨識','<div class="loading">'+ico('wave',42)+'<p>Gemini 正在解析這份資料…</p></div>');
 try{
  let resp=await fetch(endpoint,{method:'POST',body:JSON.stringify({...payload,today:current()}),headers:{'Content-Type':'text/plain;charset=UTF-8'},credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(50000)});
  if(!resp.ok)throw Error('目前無法連線到辨識服務。');let data=await resp.json();if(seq!==activeTicket)return;normalizeCloud(data,src)
 }catch(e){if(seq===activeTicket)modal('尚未入帳','<p>'+enc(e.name==='SyntaxError'||e.name==='TypeError'?'連線失敗，請稍後重試或改用本機文字。':e.message)+'</p><div class="foot">'+btn('write','改用文字','edit','primary')+'</div>')}
 finally{if(seq===activeTicket)busy=false}
}
function infoCloud(){
 modal('雲端辨識尚未開啟','<p>這個版本還沒連接專用 Gemini 服務。可以先用本機解析文字、試聽範例，或從裝置鍵盤語音輸入。</p><div class="foot">'+btn('sample','試聽範例','play','soft')+btn('write','輸入文字','edit','primary')+'</div>')
}
function processText(q,cloud=false){
 q=q.trim();if(!q)return warn('請先輸入內容。');if(q.length>620)return warn('文字請控制在 620 字以內。');
 if(cloud)return requestCloud({text:q},'文字');
 commandLocal(q)
}
function asData(b){return new Promise((resolve,reject)=>{let f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.onerror=reject;f.readAsDataURL(b)})}
async function compress(file){
 if(file.size>16500000)throw Error('照片上限 16 MB。');
 let pic=await createImageBitmap(file),c=document.createElement('canvas'),r=Math.min(1,1680/Math.max(pic.width,pic.height));
 c.width=Math.round(pic.width*r);c.height=Math.round(pic.height*r);let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(pic,0,0,c.width,c.height);pic.close();
 return new Promise((resolve,reject)=>c.toBlob(b=>b&&b.size<2250000?resolve(b):reject(Error('請裁切照片後重試。')),'image/jpeg',.82))
}
async function pcm(blob){
 if(blob.size>18000000)throw Error('錄音檔上限 18 MB。');
 let ac=new AudioContext(),ab;
 try{ab=await ac.decodeAudioData(await blob.arrayBuffer())}finally{await ac.close()}
 if(ab.duration>60.5||ab.duration<.3)throw Error('請提供 0.3 至 60 秒的清晰錄音。');
 let rate=16000,offline=new OfflineAudioContext(1,Math.ceil(rate*ab.duration),rate),node=offline.createBufferSource();node.buffer=ab;node.connect(offline.destination);node.start();
 let pcm=(await offline.startRendering()).getChannelData(0),buf=new ArrayBuffer(44+pcm.length*2),v=new DataView(buf);
 function str(i,s){for(let c of s)v.setUint8(i++,c.charCodeAt(0))}
 str(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,pcm.length*2,true);pcm.forEach((s,i)=>v.setInt16(44+i*2,Math.max(-1,Math.min(1,s))*32767,true));
 return new Blob([buf],{type:'audio/wav'})
}
let tempURL='',chosen=null;
function release(){if(tempURL)URL.revokeObjectURL(tempURL);tempURL='';chosen=null}
async function preview(file,src){
 if(!file)return;
 let seq=++activeTicket;
 modal('準備檔案','<p>在裝置上處理檔案…</p>');
 try{let isPic=src==='照片',blob=isPic?await compress(file):await pcm(file);if(seq!==activeTicket)return;
 release();tempURL=URL.createObjectURL(blob);chosen={blob,src};
 modal(endpoint?'核對後送出':'本機預覽',(isPic?'<img class="preview" alt="憑證預覽" src="'+tempURL+'">':'<audio controls src="'+tempURL+'"></audio>')+(endpoint?'<p>只會將這份'+src+'與今天日期經專案的 Google Apps Script 傳給 Gemini。請確認不含姓名、卡號、帳戶等敏感資料。</p><div class="foot">'+btn('close','取消','','outline')+btn('sendfile','同意並辨識','spark','primary')+'</div>':'<p>目前僅在本機預覽，尚未連接雲端辨識服務。可以手動輸入，或先試用範例。</p><div class="foot">'+btn('write','改用文字','edit','outline')+btn(isPic?'receiptDemo':'sample','試用範例','play','primary')+'</div>'))
 }catch(e){if(seq===activeTicket)modal('無法讀取檔案','<p>'+enc(e.name==='Error'?e.message:'請換成 JPG、PNG、MP3 或 WAV，確認檔案完整。')+'</p>')}
}
function stopAudio(cancel=false){
 if(rec){if(cancel)rec.onstop=null;if(rec.state!=='inactive')rec.stop();rec=null}
 if(media){media.getTracks().forEach(t=>t.stop());media=null}if(ctx){ctx.close().catch(()=>{});ctx=null}cancelAnimationFrame(anim)
}
async function record(){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return modal('無法錄音','<p>請用 HTTPS 或本機網址開啟，並允許麥克風權限。</p>'+btn('sample','試聽範例','play','soft'));
 modal('語音記帳','<div class="rec"><div class="orb">'+ico('mic',38)+'</div><h2 id="seconds">準備麥克風…</h2><canvas id="level" width="450" height="76"></canvas><p>最長 60 秒，停止後可以先試聽。</p>'+btn('stop','停止錄音','stop','primary')+'</div>');
 let seq=++activeTicket;
 try{
  let s=await navigator.mediaDevices.getUserMedia({audio:true});
  if(seq!==activeTicket||!$('panel').open){s.getTracks().forEach(t=>t.stop());return}
  media=s;ctx=new AudioContext();let analysis=ctx.createAnalyser();analysis.fftSize=128;ctx.createMediaStreamSource(s).connect(analysis);
  rec=new MediaRecorder(s);let parts=[],mime=rec.mimeType;rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onstop=()=>{if(seq===activeTicket)preview(new Blob(parts,{type:mime}),'錄音')};rec.start();
  let start=performance.now(),g=$('level').getContext('2d'),buf=new Uint8Array(64);
  function tick(){if(!rec||!$('seconds'))return;let sec=Math.floor((performance.now()-start)/1000);if(sec>=60)return stopAudio();$('seconds').textContent='00:'+String(sec).padStart(2,'0');analysis.getByteFrequencyData(buf);g.clearRect(0,0,450,76);g.fillStyle='#635bf6';buf.forEach((v,i)=>{let h=3+65*v/255;g.fillRect(7*i,38-h/2,4,h)});anim=requestAnimationFrame(tick)}tick()
 }catch(e){stopAudio(true);if(seq===activeTicket)modal('無法啟動麥克風','<p>請檢查瀏覽器的麥克風權限，或使用錄音檔。</p>'+btn('sound','匯入錄音','wave','soft'))}
}
function photoBox(){
 modal('拍照或上傳憑證','<p>支援發票、手寫收據、訂單、刷卡與轉帳截圖。請先遮住個人資料。</p><div class="stack">'+btn('pickPhoto','選擇圖片','photo','primary')+btn('camera','開啟相機','photo','outline')+btn('receiptDemo','試算折扣收據','spark','soft')+'</div><p class="dim">'+(endpoint?'先預覽再決定是否送出辨識。':'目前可預覽照片，真實辨識等待雲端啟用。')+'</p>')
}
function receiptDemo(){
 modal('折扣收據範例','<div class="receipt"><h3>晨光早餐店</h3><small>'+current()+'　範例明細</small><div class="lineitem">蛋餅<b>50</b></div><div class="lineitem">奶茶<b>30</b></div><div class="lineitem">套餐折扣<b>−8</b></div><div class="lineitem">實付<b>NT$72</b></div></div><p>試算兩項各自的折後價格。可改動其中一筆金額，觀察系統如何攔下總額不符的帳。</p><p class="dim">此為虛構收據，使用預填的辨識欄位，本機計算折扣。</p><div class="foot">'+btn('parseReceipt','拆成兩筆','spark','primary')+'</div>')
}
function parseReceipt(){
 const items=['蛋餅','奶茶'].map((name,i)=>({name,amount:i?30:50,store:'晨光早餐店',invoice:'DEMO-'+current(),date:current()}));
 normalizeCloud({items,paid:72,discount:8,transcript:'示範收據　蛋餅 50 元，奶茶 30 元，折扣 8 元。'},'範例收據')
}
function capture(a){
 if(a==='photo')return photoBox();
 if(a==='receiptDemo')return receiptDemo();
 if(a==='parseReceipt')return parseReceipt();
 if(a==='camera'||a==='pickPhoto'){
  if(a==='camera')$('photo').setAttribute('capture','environment');else $('photo').removeAttribute('capture');
  $('photo').value='';return $('photo').click()
 }
 if(a==='record')return modal('用說的記帳','<p>試著說「昨天晚餐 1,200 元，四個人平分，我先付」。</p><div class="stack">'+btn('micgo','開始錄音','mic','primary')+btn('sample','試聽範例並拆帳','play','soft')+btn('sound','匯入錄音檔','wave','outline')+'</div><p class="dim">'+(endpoint?'辨識前可先試聽，按同意後才送出。':'示範逐字稿可在本機解析，錄音辨識等待雲端啟用。')+'</p>');
 if(a==='micgo')return record();
 $(a).value='';$(a).click()
}


function settings(){
 modal('帳本設定','<p>正在使用<b>'+(demo?'示範帳本':'私人帳本')+'</b>。兩本資料分開儲存。</p><label>每月預算（新台幣）<input type="number" min="1" id="limit" value="'+book.limit+'"></label><div class="foot">'+btn('limit','儲存預算','','primary')+'</div><div class="lineitem">Gemini 辨識<small>'+(endpoint?'已設定服務網址':'尚未連接')+'</small></div><div class="lineitem">已記住的分類<small>'+Object.keys(book.prefs).length+' 個</small></div><div class="stack">'+btn('switch','切換帳本','swap','outline')+btn('export','匯出 Excel 與備份','download','outline')+(undo?btn('undo','復原上次變更','undo','soft'):'')+(demo?btn('reset','重設示範資料','','danger'):'')+btn('privacy','資料與隱私','','flat')+'</div>')
}
function download(blob,n){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3500)
}
function confirmRestore(file){
 if(!file||file.size>5000000)return warn('請選用小於 5 MB 的備份。');
 file.text().then(str=>{
 let v=JSON.parse(str);
 if(!v||v.version!==1||v.demo!==demo||!v.book||!Array.isArray(v.book.rows)||!Number.isSafeInteger(v.book.limit)||v.book.limit<=0||v.book.limit>1e9)throw Error();
 let copy=baseBook(),ids=new Set();copy.limit=v.book.limit;
 for(let x of v.book.rows){
   if(!x||typeof x.id!=='string'||!/^[a-zA-Z0-9-]{1,55}$/.test(x.id)||ids.has(x.id)||!['支出','收入'].includes(x.kind)||!M.units.includes(x.currency)||![x.rate,x.amount].every(Number.isFinite)||typeof x.business!=='boolean'||![x.name,x.cat,x.note,x.people,x.store,x.proof,x.source,x.date].every(t=>typeof t==='string')||!(x.kind==='支出'?M.expense:M.income).includes(x.cat)||M.check(x))throw Error();
   ids.add(x.id);copy.rows.push(x);M.learn(x,copy.prefs)
 }
 for(let key of M.units)if(Number.isFinite(v.book.rates?.[key]))copy.rates[key]=v.book.rates[key];
 copy.ignored=(v.book.ignored||[]).filter(id=>ids.has(id));
 if(confirm('這會取代目前'+(demo?'示範':'私人')+'帳本，還原 '+copy.rows.length+' 筆。要繼續嗎？')&&change(()=>book=copy)){close();render();notify('已還原備份。')}
 }).catch(()=>warn('備份格式不符或帳本不同，原始資料保持不變。'))
}
function action(a,id=''){
 let x=pick(id),i=Number(id);
 if(a==='close')return close();
 if(a==='switch'){
  modal('選擇帳本','<p>測試資料和個人紀錄分開保存。切換不會刪除任何資料。</p><div class="stack">'+btn('mode','示範帳本　'+(demo?'使用中':''),'play',demo?'soft':'outline','demo')+btn('mode','私人帳本　'+(!demo?'使用中':''),'wallet',!demo?'soft':'outline','mine')+'</div>');return
 }
 if(a==='mode'){demo=id==='demo';try{localStorage.setItem(prefix+'active',demo?'sample':'personal')}catch{}question=filter=search='';allDates=false;cursor=current();period='month';undo=null;close();load();go('home');return}
 if(a==='settings')return settings();
 if(a==='privacy')return modal('資料與隱私','<p>資料留在目前的瀏覽器，其他裝置不會同步。請定期下載備份，清除網站資料後無法從伺服器取回。共用電腦上的其他使用者可能看到同一個帳本。</p><p>雲端只處理你選擇傳送的內容，請先遮掉姓名、載具、帳號、信用卡及個人識別資料。照片或錄音僅用於當次辨識，帳本保留解析結果，沒有存放原始檔。Google 對傳入資料的處理依該服務條款而定。</p><p>金額以新台幣整元記帳。外幣使用自行輸入的匯率，月底預測按已過天數計算。</p>');
 if(a==='export')return modal('匯出與備份','<p>目前'+(demo?'示範':'私人')+'帳本共 '+book.rows.length+' 筆。檔案包含明細，請妥善保管。</p><div class="stack">'+btn('xlsx','完整 Excel 帳本（含月統計）','download','primary')+btn('backup','下載 JSON 備份','file','outline')+btn('restore','從備份還原','undo','outline')+'</div>');
 if(a==='xlsx')return download(Workbook(book.rows),'記一嘴_'+(demo?'示範':'私人')+'_'+current()+'.xlsx');
 if(a==='backup')return download(new Blob([JSON.stringify({version:1,demo,book})],{type:'application/json'}),'記一嘴_'+(demo?'示範':'私人')+'_'+current()+'.json');
 if(a==='restore'){$('restore').value='';$('restore').click();return}
 if(a==='reset'||a==='undo'||a==='limit'||a==='erase'||a==='ignore'||a==='unignore'||a==='apply'){
  let fn;
  if(a==='reset'){if(!demo||!confirm('確定將示範帳本重設為原始範例？'))return;fn=()=>book=seeds()}
  if(a==='undo'&&undo)fn=()=>book=structuredClone(undo);
  if(a==='limit'){let v=Number($('limit').value);if(!Number.isSafeInteger(v)||v<1||v>1e9)return warn('預算請填 1 至 10 億的整數');fn=()=>book.limit=v}
  if(a==='erase')fn=()=>book.rows=book.rows.filter(y=>y.id!==id);
  if(a==='ignore')fn=()=>book.ignored.push(id);
  if(a==='unignore')fn=()=>book.ignored=[];
  if(a==='apply'){
    let [act,k]=id.split('|'),target=pick(k),v=Number($('value').value);
    if(!target||!Number.isSafeInteger(v)||v<=0)return warn('請輸入正整數。');
    let key=act==='refund'?'returned':'collected',newx={...target,[key]:target[key]+v},e=M.check(newx);if(e)return warn(e);
    fn=()=>Object.assign(target,newx);
  }
  if(fn&&change(fn)){close();question='';render();notify('已更新帳本。')}return
 }
 if(a==='month'||a==='week'||a==='prev'||a==='next'||a==='now'){
   if(a==='prev'||a==='next'){let n=a==='next'?1:-1;cursor=period==='month'?M.month(cursor,n):M.add(cursor,n*7)}
   else if(a==='now')cursor=current();else{period=a;cursor=current()}
   allDates=false;render();return
 }
 if(a==='all'){allDates=!allDates;listRows();return}
 if(a==='day')return modal(id+' 的消費',records(book.rows.filter(x=>x.date===id)));
 if(a==='cat'){let rs=M.inside(book.rows,range()),top=M.stats(rs).slice(0,4).map(o=>o.name);return modal(dtTitle()+'　'+id,records(sorted(rs.filter(x=>x.kind==='支出'&&M.mine(x)>0&&(id==='其餘'?!top.includes(x.cat):x.cat===id)))))}
 if(a==='ledger'||a==='report')return go(a);
 if(a==='add'||a==='advance'||a==='subscribe')return startDraft([{...M.fresh(),group:a==='advance'?2:1,monthly:a==='subscribe',cat:a==='subscribe'?'訂閱':'其他'}]);
 if(a==='detail')return detail(x);
 if(a==='renew'){let row={...x,date:M.subscriptions(book.rows).find(o=>o.x.id===id).next,returned:0,collected:0,proof:'',monthly:true};delete row.id;return startDraft([row],'請核對扣款日期與金額後再入帳。')}
 if(a==='edit')return startDraft([x]);
 if(['collect','refund','remove'].includes(a))return adjust(a,x);
 if(a==='write')return writeBox();
 if(a==='sample')return audioExample();
 if(a==='parseDemo')return commandLocal($('words').value,'範例語音');
 if(a==='fill'){$('words').value=id;return}
 if(a==='process')return processText($('words').value,!!$('cloud')?.checked);
 if(a==='prompt'){$('query').value=id;return processText(id,$('cloud')?.checked)}
 if(['photo','sound','record','micgo','pickPhoto','camera','receiptDemo','parseReceipt'].includes(a))return capture(a);
 if(a==='stop')return stopAudio();
 if(a==='sendfile'&&chosen&&!busy){let f=chosen;chosen=null;let ticket=activeTicket;asData(f.blob).then(data=>{if(ticket===activeTicket){release();requestCloud({mime:f.blob.type,data},f.src)}}).catch(()=>warn('請重選檔案'));return}
 if(a==='follow'){
   let q=M.clean($('follow'+i).value),num=+(q.match(/(\d+)\s*個?人/)?.[1]||0),y=drafts[i];
   if(/報帳|公司/.test(q))y.business=true;
   else if(num>=2&&num<=100)y.group=num;
   else if(!/自己|1個?人|我個人/.test(q))return warn('請說明是「自己付」、「公司報帳」或「幾人平分」。');
   y.askSplit=false;dupDecisions={};return review()
 }
 if(a==='save')return save();
 if(a==='more'){if(drafts.length>=30)return warn('一次最多 30 筆');drafts.push(M.fresh(drafts.at(-1)?.date));review();$('body').querySelector('.draft:last-of-type')?.scrollIntoView();return}
 if(a==='drop'||a==='skip'){
   if(expected!==null&&a==='skip')expected=Math.max(0,expected-drafts[i].amount);
   drafts.splice(i,1);dupDecisions={};return drafts.length?review():close()
 }
 if(a==='dupKeep'||a==='merge'){dupDecisions[i]=a==='dupKeep'?'keep':dup(drafts[i],i)?.id;return calc(i)}
 if(a==='kind'||a==='allocation'){
  let [k,v]=id.split('-'),y=drafts[k];
  if(a==='kind'&&y.kind!==v){y.kind=v;y.cat=M.category(y.name,v,book.prefs,y.store);y.group=1;y.business=false;y.monthly=false;y.askSplit=false}
  if(a==='allocation'){y.askSplit=false;y.group=v==='1'?Math.max(2,y.group):1;y.business=v==='2';y.people=''}
  review();$('body').querySelector('[data-i="'+k+'"]').scrollIntoView({block:'nearest'});return
 }
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-act]');if(el)action(el.dataset.act,el.dataset.id)});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='search'||el.id==='filter'){search=$('search').value;filter=$('filter').value;listRows();return}
 if(el.id==='expected'){expected=Number(el.value);return}
 if(!el.dataset.k)return;
 let i=Number(el.closest('.draft').dataset.i),x=drafts[i],k=el.dataset.k;
 x[k]=el.type==='number'?Number(el.value):el.type==='checkbox'?el.checked:el.value;
 if(k==='name'&&!x.id&&!x.catFixed){x.cat=M.category(x.name,x.kind,book.prefs,x.store);el.closest('.draft').querySelector('[data-k="cat"]').value=x.cat}
 if(k==='cat')x.catFixed=true;
 if(k==='currency'){x.rate=x.currency==='TWD'?1:book.rates[x.currency]||0;dupDecisions={};review();$('body').querySelector('[data-i="'+i+'"] details').open=true;return}
 dupDecisions={};drafts.forEach((_,j)=>calc(j))
});
document.addEventListener('submit',e=>{if(e.target.id==='askform'){e.preventDefault();processText($('query').value,$('cloud')?.checked)}});
$('photo').onchange=e=>preview(e.target.files[0],'照片');$('sound').onchange=e=>preview(e.target.files[0],'錄音');$('restore').onchange=e=>confirmRestore(e.target.files[0]);
$('panel').addEventListener('cancel',e=>{e.preventDefault();close()});$('panel').addEventListener('close',release);
window.addEventListener('hashchange',()=>{close();allDates=false;search=filter='';render();window.scrollTo(0,0)});
window.addEventListener('pagehide',()=>{stopAudio(true);release()});window.addEventListener('resize',waves);
window.addEventListener('storage',e=>{if(e.key===modekey()){close();load();undo=null;render();notify('另一分頁已更新帳本，請重新確認。')}});
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=ico(el.dataset.icon));
try{demo=localStorage.getItem(prefix+'active')!=='personal'}catch{}
load();render();

