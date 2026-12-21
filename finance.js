'use strict';
const Money=(()=>{
 const expense=['餐飲','交通','購物','日用品','娛樂','居家','學習','醫療','訂閱','其他'], income=['薪資','獎金','兼職','投資','其他收入'];
 const palette=['#5455fa','#23b4c4','#fc9560','#a27afa','#ef668a','#457ead','#61ba81','#e4b243','#73839c','#acb2c8'];
 const rules=[
 ['訂閱',/netflix|spotify|youtube|icloud|訂閱|月費|chatgpt|disney/i],
 ['日用品',/衛生紙|洗衣|牙刷|洗髮|洗面|清潔|洗碗|牙膏|沐浴/],
 ['餐飲',/飯|吃|粥|咖啡|漢堡|吐司|飲料|奶茶|飲品|拿鐵|茶|果汁|可樂|酒|早餐|中餐|下午茶|午餐|晚餐|宵夜|餐|麵|火鍋|燒肉|便當|雞排|點心|蛋餅|水餃|披薩|牛奶|麥當勞|星巴克|水果|牛肉|壽司|麵包|拉麵|豆漿|餅乾|冰淇淋|超商|食材|外送|foodpanda|uber ?eats/i],
 ['交通',/加油|捷運|計程車|停車|車資|公車|高鐵|客運|台鐵|火車|uber|youbike|搭車|油錢/i],
 ['娛樂',/桌遊|電影|唱歌|演唱會|遊戲|展覽|玩具|健身|ktv|旅遊/i],
 ['居家',/房租|電費|水費|網路費|瓦斯|租金|管理費|家具/],
 ['學習',/筆記|課本|書|印刷|影印|文具|學費|報名費|課程/],['醫療',/診所|醫院|藥局|掛號|看病|健保|感冒/],['購物',/外套|襪|衣|褲|耳機|包包|鞋|服飾|手錶|購物|蝦皮|手機|帆布包|鍵盤|帽子/]];
 const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s._。，、,()（）!！\-]/g,'');
 const pad=x=>String(x).padStart(2,'0'),iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),dt=s=>new Date(s+'T12:00:00'),add=(s,n)=>{let d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
 const today=()=>iso(new Date()),start=s=>s.slice(0,7)+'-01', month=(s,n)=>{let d=dt(start(s));d.setMonth(d.getMonth()+n);return iso(d)},end=s=>add(month(s,1),-1),week=s=>add(s,-((dt(s).getDay()+6)%7));
 const valid=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&iso(dt(d))===d;
 function bounds(period,s=today()){
   let w=week(s),a=start(s),b=end(s);
   if(period==='上週')return [add(w,-7),add(w,-1)];
   if(period==='本週')return [w,add(w,6)];
   if(period==='上月')return [month(s,-1),add(a,-1)];
   if(period==='今天')return [s,s];if(period==='昨天')return [add(s,-1),add(s,-1)];
   return [a,b];
 }
 const inside=(rows,[a,b])=>rows.filter(x=>x.date>=a&&x.date<=b);
 const sum=(xs,f=x=>x)=>xs.reduce((n,x)=>n+f(x),0);
 function category(name,kind='支出',prefs={},store=''){
   let known=prefs[kind+':'+norm(store)+'/'+norm(name)]||prefs[kind+':/'+norm(name)];
   if(known&&(kind==='收入'?income:expense).includes(known))return known;
   if(kind==='收入')return /薪|工資|月入/.test(name)?'薪資':/獎|紅包/.test(name)?'獎金':/兼職|家教|打工|接案/.test(name)?'兼職':/利息|股息|配息/.test(name)?'投資':'其他收入';
   return rules.find(([,re])=>re.test(name))?.[0]||'其他'
 }
 function learn(x,prefs){prefs[x.kind+':'+norm(x.store)+'/'+norm(x.name)]=x.cat}
 function fresh(date=today()){return {kind:'支出',date,name:'',cat:'其他',amount:0,currency:'TWD',rate:1,store:'',note:'',group:1,people:'',business:false,returned:0,collected:0,monthly:false,proof:'',source:'手動'}}
 const gross=x=>Math.round(x.amount*x.rate),net=x=>gross(x)-(x.returned||0),mine=x=>x.kind==='收入'?0:x.business?0:Math.ceil(net(x)/x.group),due=x=>x.kind==='收入'?0:net(x)-mine(x),owed=x=>due(x)-x.collected;
 const spend=rs=>sum(rs,mine),earn=rs=>sum(rs.filter(x=>x.kind==='收入'),net);
 function check(x){
   if(!valid(x.date))return '請填寫有效的日期';
   if(!x.name.trim())return '請補上消費或收入名稱';
   if(!(x.amount>0&&x.amount<=1e9))return '「'+x.name+'」的金額是多少？';
   if(!(x.rate>0&&x.rate<=10000)||gross(x)<1||gross(x)>1e10)return '請確認匯率與換算後的台幣金額';
   if(!Number.isInteger(x.group)||x.group<1||x.group>100)return '分帳人數請填 1 至 100 的整數，包含自己';
   if(!Number.isInteger(x.returned)||x.returned<0||net(x)<0)return '退款不可超過原始金額';
   if(!Number.isInteger(x.collected)||x.collected<0||owed(x)<0)return '收回款項超出應收，請核對已收金額或分攤方式';
   if(x.kind==='收入'&&(x.business||x.group!==1||x.returned||x.collected))return '收入不能同時設定代墊或退款';
   if(x.business&&x.group>1)return '請選擇報帳或朋友分攤其中一種';
   return ''
 }
 function stats(rs){return expense.map((name,i)=>({name,color:palette[i],value:spend(rs.filter(x=>x.cat===name))})).filter(x=>x.value>0).sort((a,b)=>b.value-a.value)}
 function budget(rs,s,limit,now=today()){
  let last=end(s),days=+last.slice(-2),elapsed=now<start(s)?0:now>last?days:+now.slice(-2);
  let used=spend(inside(rs,[start(s),last])),balance=limit-used,more=days-elapsed;
  return {used,limit,balance,days,more,elapsed,predict:elapsed?Math.round(used/elapsed*days):null,per:more?Math.max(0,Math.floor(balance/more)):null}
 }
 function duplicate(x,rows){
   return rows.find(y=>y.id!==x.id&&y.kind===x.kind&&((x.proof&&norm(y.proof)===norm(x.proof)&&x.date.slice(0,4)===y.date.slice(0,4)&&(!x.itemized||norm(x.name)===norm(y.name)))||
     (x.date===y.date&&gross(x)===gross(y)&&(norm(y.name).includes(norm(x.name))||norm(x.name).includes(norm(y.name))||x.store&&norm(x.store)===norm(y.store)||x.source!==y.source))))
 }
 function subscriptions(rows){
   let map=new Map();
   for(const x of rows.filter(x=>x.kind==='支出'&&net(x)>0&&!x.business)){
     let key=norm(x.store||x.name)+':'+mine(x); if(!map.has(key))map.set(key,[]);map.get(key).push(x)
   }
   const result=[];
   for(let list of map.values()){
     list.sort((a,b)=>b.date.localeCompare(a.date));let x=list[0],cycle=list.some((t,i)=>i&&month(t.date,1)===start(x.date)&&Math.abs(+t.date.slice(-2)- +x.date.slice(-2))<=4);
     if(x.monthly||x.cat==='訂閱'||cycle){
       let first=month(x.date,1),next=first.slice(0,8)+pad(Math.min(+x.date.slice(-2),+end(first).slice(-2)));
       result.push({x,next,guess:!x.monthly&&x.cat!=='訂閱'})
     }
   }return result.sort((a,b)=>a.next.localeCompare(b.next))
 }
 const digit={'零':0,'〇':0,'一':1,'二':2,'兩':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
 function cn(v){
   if(!/[十百千萬万]/.test(v))return Number([...v].map(a=>digit[a]).join(''));
   let acc=0,n=0,big=0;
   for(let c of v){if(c in digit)n=digit[c];else if(c==='萬'||c==='万'){big+=(acc+n||1)*10000;n=acc=0}else{acc+=(n||1)*({'十':10,'百':100,'千':1000}[c]);n=0}}
   return big+acc+n
 }
 function clean(text){
  return text.normalize('NFKC').replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/週([一二三四五六日天])/g,(_,d)=>'週'+(digit[d]||7)+'日').replace(/星期([一二三四五六日天])/g,(_,d)=>'週'+(digit[d]||7)+'日')
   .replace(/[一二兩两三四五六七八九十百千萬万〇零]+/g,(s,i,t)=>s.length>1||/[元塊人位美日折個]/.test(t[i+1]||'')?String(cn(s)):s)
   .replace(/(\d+)\s*萬/g,(_,n)=>String(+n*10000)).replace(/(\d+)千/g,(_,n)=>String(+n*1000)).replace(/(\d+)百/g,(_,n)=>String(+n*100))
 }
 function dateFor(txt,base){
   const m=txt.match(/(?:(20\d\d)[/年-])?(\d{1,2})[月/-](\d{1,2})[日號]?/);
   if(m)return (m[1]||base.slice(0,4))+'-'+pad(m[2])+'-'+pad(m[3]);
   let wd=txt.match(/(上|本|這)?週([1-7])日/);if(wd)return add(week(base),Number(wd[2])-1-(wd[1]==='上'?7:0));
   return add(base,txt.includes('前天')?-2:/昨天|昨晚|昨日/.test(txt)?-1:0)
 }
 const dates=/(?:20\d\d[年/-])?\d{1,2}[月/-]\d{1,2}[日號]?|(?:上|本|這)?週[1-7]日|前天|昨天|昨晚|昨日|今天|今天早上|今日|剛剛|剛才/g;
 const currencies={'日圓':'JPY','日幣':'JPY','日元':'JPY','美元':'USD','美金':'USD','歐元':'EUR','港幣':'HKD','港元':'HKD','韓元':'KRW','韓幣':'KRW','人民幣':'CNY','英鎊':'GBP','泰銖':'THB'};
 const units=['TWD',...new Set(Object.values(currencies))];
 const groupRe=/(\d+)\s*(?:個)?(?:人|位)(?:一起|平均|均分|分攤|平分|分帳|各付|AA|攤)?/i;
 const company=/公司(?:出差|負擔|付|的)|可(?:以)?報帳|報公帳|公司報帳|公費/;
 function tidy(s){
   return s.trim().replace(/^(?:(?:今天|昨天|剛剛|上午|早上|中午|晚上|下午|另外|還有|還|接著|我|然後|再|先|去|在|有|跟朋友|和朋友|跟同學|和同學|幫我記一筆|幫我記|買了|買|吃了|喝了|吃(?=火鍋)|一本(?=書)|一杯|一份|一個|1個|搭了|是|了|的|[，,\s+、。;:！]))+/,'').replace(/(?:花費了|總共花了|總共|花了|付了|支出|收入|收了|收到|入帳|刷了|花|要|共|用掉|付|了|為|約|新台幣|台幣|NT\$|[$：:\s])+$/ig,'').trim()
 }

 function parse(text,base=today(),prefs={},rates={}){
   let src=clean(text).replace(/塊錢|块钱|塊|块/g,'元'), date=base,out=[],pending=[],issues=[];
   for(let clause of src.split(/[,，。；;、\n！？!？]|(?<=元)\s*(?:然後|還有|跟|以及|還|和)/).map(t=>t.trim()).filter(Boolean)){
     if(clause.match(dates))date=dateFor(clause,base);
     dates.lastIndex=0;
     const group=Number(clause.match(groupRe)?.[1]||1),biz=company.test(clause),isSplit=group>1||/平分|分攤|分帳|AA|代墊|先付|我墊|跟朋友|和朋友|跟同學|和同學/i.test(clause);
     let s=clause.replace(dates,'').replace(groupRe,'').replace(/包含我|含我|平分|均分|平均|分攤|分帳|一起|先付的?|我付的|我墊的?|我先墊|代墊|可報帳|公司報帳|報公帳|公費|可以報帳|AA/ig,'').replace(/(\d+)[點時]\d*分?/g,'').trim();
     if(!/\d/.test(s)&&(group>1||biz||/我先付|分攤|平分/.test(clause))&&out.length){
       let prev=out[out.length-1];if(biz){prev.business=true;prev.group=1;prev.askSplit=false}else if(group>1){prev.group=group;prev.askSplit=false}else if(!prev.business&&prev.group===1)prev.askSplit=true;continue
     }
     if(!s)continue;
     if(/(?:各|每[人份件杯]|[x×*]\s*\d|打\d折|找零|折價|折扣|付現|總計|合計|共計|\d+\s*[個杯件張份瓶包盒])/.test(s)){issues.push('請確認數量、折扣與實付金額。若有單價或總計，可改用雲端解析。');if(/總計|合計|共計|找零|付現|折價|折扣/.test(s))continue}
     let m,rx=/(\d+(?:\.\d+)?)\s*(日圓|日幣|日元|美元|美金|歐元|港幣|港元|韓元|韓幣|人民幣|英鎊|泰銖|USD|JPY|EUR|CNY|HKD|KRW|GBP|THB|台幣|元)?/ig,pos=0,prev=null;
     while((m=rx.exec(s))){
       let raw=s.slice(pos,m.index),name=tidy(raw.replace(/(?:收到|領到|領了|收進|收入|支出|賺了|賺到)/g,'')),cur=m[2]||'';
       if(!name&&pending.length)name=pending.pop();
       if(!name&&m.index===0&&!/\d/.test(s.slice(rx.lastIndex)))name=tidy(s.slice(rx.lastIndex));
       const kind=/薪水|薪資|獎金|兼職收入|家教費|接案收入|收入|領到|入帳|股息|收款|收到|賺了|賺到|打工費/.test(raw+name)?'收入':'支出';
       let currency=currencies[cur]||(units.includes(cur.toUpperCase())?cur.toUpperCase():'TWD');
       let x={...fresh(date),kind,name,cat:category(name,kind,prefs),amount:+m[1],currency,rate:currency==='TWD'?1:rates[currency]||0,group:kind==='支出'&&!biz?group:1,business:biz&&kind==='支出',askSplit:kind==='支出'&&!biz&&group===1&&isSplit,source:'文字'};
       out.push(x);prev=x;pos=rx.lastIndex
     }
     if(!prev){let a=tidy(s);if(a&&!/^(我的?|朋友|公司|自己|上班|出差|早上|午餐吃了|這是|是我|我先)$/.test(a))pending.push(a)}
     else if(/\S/.test(s.slice(pos))&&tidy(s.slice(pos))&&prev.name!==tidy(s.slice(pos)))issues.push('請核對尚未解析的內容「'+s.slice(pos).slice(0,40)+'」')
   }
   pending.forEach(name=>out.push({...fresh(date),name,source:'文字',cat:category(name,'支出',prefs)}));
   return {rows:out,warning:[...new Set(issues)].join(' ')}
 }
 function command(raw){
   const text=clean(raw);
   let action=/退款|退費|退了|退貨|退回/.test(text)?'refund':/已還|還我|還了|收回|已報銷|報帳完成|已收款|結清/.test(text)?'collect':/改成|更正|修正|改為|調成|其實是|改到|設為|才對|幫我改|改分類|是公司|可報帳|可以報帳|改記/.test(text)?'edit':/刪除|刪掉/.test(text)?'remove':'';
   if(!action||/還沒|尚未|還有誰|還欠/.test(text))return null;
   const tail=text.split(/改成|更正為|修改為|修正為|改為|調成|其實是|改到|設為|改記|退款|退費|退了|退回|還了|還我|已還|收回|結清|已報銷|已收款/).at(-1);
   let target=text.replace(dates,'').replace(/改成|更正為|改為|調成|其實是|改到|設為|改記|退款|退費|退了|退回|還了|還我|已還|收回|結清|已報銷|已收款|是公司|可以報帳|可報帳/,'#').split('#')[0].replace(/幫我|把|之前|上次|剛剛|剛才|那筆|這筆|這個|那個|上一筆|最近|最後一筆|的|消費|那個|我要|請|改|刪除|刪掉|退貨|了|元|[0-9\s，,。]/g,'');
   let val=Number(tail.match(/\d+(?:\.\d+)?/)?.[0]||0);
   return {action,target,val,cat:[...expense,...income].find(k=>tail.includes(k)),biz:company.test(text),recent:/剛剛|剛才|上一筆|最近一筆|最後一筆/.test(text),date:text.replace(/剛剛|剛才/g,'').match(dates)?dateFor(text,today()):null}
 }
 function matches(cmd,rows){
   const s=norm(cmd.target);
   let list=rows.filter(x=>(!cmd.date||x.date===cmd.date)&&(cmd.action!=='collect'||owed(x)>0)&&(cmd.action!=='refund'||x.kind==='支出'&&net(x)>0));
   if(s)list=list.filter(x=>[x.name,x.store,x.note,x.people,x.cat].some(k=>norm(k)&&(norm(k).includes(s)||s.includes(norm(k)))));
   return cmd.recent?list.slice(0,1):list
 }
 const cash=n=>'NT$'+Math.round(n).toLocaleString('en-US'),fmt=n=>Math.round(n).toLocaleString('en-US')+' 元';
 function ask(raw,rows,limit,now=today(),plan={}){
   let q=raw.trim(),period=/上個?月/.test(q)?'上月':/上週|上禮拜/.test(q)?'上週':/週|星期|禮拜/.test(q)?'本週':q.includes('昨天')?'昨天':q.includes('今天')?'今天':plan.period||'本月';
   let [a,b]=bounds(period,now);b=b>now?now:b;
   let range=inside(rows,[a,b]),p=budget(rows,now,limit,now),cat=expense.slice(0,-1).find(c=>q.includes(c))||(/餐費|伙食|吃飯/.test(q)?'餐飲':plan.cat);
   if(/欠|還沒還|待收|代墊|報帳/.test(q)){
    let items=rows.filter(x=>owed(x)>0&&(/報帳/.test(q)?x.business:!/朋友/.test(q)||!x.business));
    return {text:'待收回 '+fmt(sum(items,owed))+'，共 '+items.length+' 筆。',rows:items}
   }
   if(/訂閱|固定扣款/.test(q)){let ls=subscriptions(rows).filter(t=>!plan.ignored?.includes(t.x.id));return {text:'每月固定與可能重複的支出合計 '+fmt(sum(ls,t=>mine(t.x)))+'，共 '+ls.length+' 項，請確認是否續訂。',rows:ls.map(t=>t.x)}}
   if(/預算|月底|超支|還能花/.test(q))return {text:'本月已花 '+fmt(p.used)+'，照目前速度月底約 '+fmt(p.predict)+'。'+(p.predict>limit?'預計超出 '+fmt(p.predict-limit)+'。':'預計剩下 '+fmt(limit-p.predict)+'。')+(p.more?'從明天起每天可用 '+fmt(p.per)+'。':''),rows:[]}
   if(/少喝|少買|一年.*省|每天.*省/.test(q)){
    let word=q.includes('咖啡')?'咖啡':q.includes('奶茶')?'奶茶':'飲料',list=rows.filter(x=>x.name.includes(word)&&mine(x)>0);
    let price=Number(q.match(/(\d+(?:\.\d+)?)\s*元/)?.[1])|| (list.length?Math.round(spend(list)/list.length):0);
    return {text:price?'以每次 '+fmt(price)+' 估算，每天少買一次'+word+'，一年可省 '+fmt(price*365)+'（365 天）。':'缺少單價。試著問「每天少喝一杯 60 元奶茶，一年省多少？」',rows:list.slice(0,3)}
   }
   const prev=period==='本週'||period==='上週'?[add(a,-7),add(b,-7)]:period.endsWith('月')?[month(a,-1),[end(month(a,-1)),add(month(a,-1),+b.slice(-2)-1)].sort()[0]]:[add(a,-1),add(b,-1)];
   let text=norm(q),words=['外送','咖啡','奶茶','早餐','午餐','晚餐','便當','計程車','電影',...rows.flatMap(x=>[x.name,x.store]).filter(x=>x?.length>1)];
   let word=words.sort((a,b)=>b.length-a.length).find(w=>text.includes(norm(w)))||plan.keyword||'';
   let filter=list=>list.filter(x=>(!cat||x.cat===cat)&&(!word||(word==='外送'?/外送|foodpanda|uber ?eats/i.test(x.name+x.store+x.note):word==='咖啡'?/咖啡|拿鐵|美式|卡布奇諾|摩卡|濃縮|espresso|latte/i.test(x.name+x.store):norm(x.name+x.store+x.note).includes(norm(word)))));
   if(/比上|比較|為什麼|原因|怎麼花|增加|多在哪|差多少/.test(q)){
    if(/比上個?月/.test(q)&&period==='上月')return ask(q.replace(/比上個?月/,'比較前期'),rows,limit,now,plan);
    if(/比上週/.test(q)&&period==='上週')return ask(q.replace('比上週','本週比較前期'),rows,limit,now,plan);
    const nowList=filter(range),prior=filter(inside(rows,prev)),diff=spend(nowList)-spend(prior),up=expense.map(c=>[c,spend(nowList.filter(x=>x.cat===c))-spend(prior.filter(x=>x.cat===c))]).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
    return {text:period+(word||cat||'')+'花了 '+fmt(spend(nowList))+'，上期同期 '+fmt(spend(prior))+'，'+(diff>=0?'多':'少')+fmt(Math.abs(diff))+'。'+(up.length?'增加最多的是'+up.map(([c,n])=>c+' '+fmt(n)).join('、')+'。':'')+(!prior.length?'上期沒有對應資料。':''),rows:nowList.sort((a,b)=>mine(b)-mine(a)).slice(0,5)}
   }
   let plus=/收入|薪水|賺了/.test(q),list=filter(range).filter(x=>plus?x.kind==='收入':mine(x)>0),n=plus?earn(list):spend(list);
   if(/最多|最高/.test(q)&&list.length&&!plus){
    let by=/哪天|那天|哪一天/.test(q)?'date':/哪家|商店/.test(q)?'store':'cat',groups={};
    for(let x of list){let k=x[by]||x.name; if(!Object.hasOwn(groups,k))Object.defineProperty(groups,k,{value:[],enumerable:true});groups[k].push(x)}
    let [key,xs]=Object.entries(groups).sort((a,b)=>spend(b[1])-spend(a[1]))[0];return {text:period+'花最多的是'+key+'，共 '+fmt(spend(xs))+'。',rows:xs}
   }
   if(!word&&!cat&&!plus&&!/花|消費|支出|錢|平均|多少|帳|總計|合計/.test(q))return {text:'請用商品、商家、收入、預算或消費期間查帳，例如「本月餐飲花多少？」',rows:[]}
   let days=Math.max(1,Math.round((dt(b)-dt(a))/86400000)+1);
   return {text:period+(word||cat||'')+(plus?'收入':'支出')+' '+fmt(n)+'，共 '+list.length+' 筆。'+(/平均|每天/.test(q)?'按 '+days+' 天算，平均每天 '+fmt(n/days)+'。':''),rows:list}
 }
 return {expense,income,palette,category,learn,fresh,valid,check,duplicate,subscriptions,stats,budget,parse,ask,command,matches,gross,net,mine,due,owed,earn,spend,sum,inside,bounds,today,dt,iso,add,start,week,month,end,cash,fmt,units,norm,clean,cn}
})();
if(typeof module!=='undefined')module.exports=Money;

