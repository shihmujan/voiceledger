'use strict';
function Workbook(rows){
 const M=Money,E=new TextEncoder(),ns='http://schemas.openxmlformats.org/',ox=ns+'officeDocument/2006/relationships',main=ns+'spreadsheetml/2006/main',ct='application/vnd.openxmlformats-officedocument.spreadsheetml.',files=[];
 function put(path,data){files.push([E.encode(path),E.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+data)])}
 const rel=(a)=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+a.map(([t,k],i)=>'<Relationship Id="r'+(i+1)+'" Type="'+ox+'/'+t+'" Target="'+k+'"/>').join('')+'</Relationships>';
 put('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+ct+'sheet.main+xml"/>'+[1,2].map(i=>'<Override PartName="/xl/worksheets/sheet'+i+'.xml" ContentType="'+ct+'worksheet+xml"/>').join('')+'</Types>');
 put('_rels/.rels',rel([['officeDocument','xl/workbook.xml']]));
 put('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+ox+'"><sheets><sheet name="收支明細" sheetId="1" r:id="r1"/><sheet name="月統計" sheetId="2" r:id="r2"/></sheets></workbook>');
 put('xl/_rels/workbook.xml.rels',rel([1,2].map(i=>['worksheet','worksheets/sheet'+i+'.xml'])));
 const xml=x=>String(x??'').replace(/[\0-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 function sheet(i,labels,body){
 const cols=labels.split(' ');
 put('xl/worksheets/sheet'+i+'.xml','<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+cols.map((k,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+(/品項|店家|備註|憑證/.test(k)?26:15)+'" customWidth="1"/>').join('')+'</cols><sheetData>'+[cols,...body].map((r,k)=>'<row r="'+(k+1)+'">'+r.map((v,j)=>'<c r="'+String.fromCharCode(65+j)+(k+1)+'" '+(Number.isFinite(v)?'t="n"><v>'+v+'</v>':'t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is>')+'</c>').join('')+'</row>').join('')+'</sheetData><autoFilter ref="A1:'+String.fromCharCode(64+cols.length)+(1+body.length)+'"/></worksheet>')
 }
 sheet(1,'日期 類型 品項 店家 分類 原幣 金額 匯率 折合台幣 退款 個人支出 分攤人數 公司報帳 待收回 已收回 對象 憑證 來源 備註 固定支出',[...rows].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>[x.date,x.kind,x.name,x.store,x.cat,x.currency,x.amount,x.rate,M.gross(x),x.returned,M.mine(x),x.group,x.business?'是':'否',M.owed(x),x.collected,x.people,x.proof,x.source,x.note,x.monthly?'是':'否']));
 sheet(2,'月份 收入 個人支出 結餘 仍待收回 交易筆數 '+M.expense.join(' '),[...new Set(rows.map(x=>x.date.slice(0,7)))].sort().map(m=>{const rs=rows.filter(x=>x.date.startsWith(m)),a=M.earn(rs),b=M.spend(rs);return[m,a,b,a-b,M.sum(rs,M.owed),rs.length,...M.expense.map(c=>M.spend(rs.filter(x=>x.cat===c)))]}));
 // Uncompressed ZIP, little-endian fields
 let blocks=[],toc=[],pos=0,len=0;
 const u16=n=>[n&255,(n>>>8)&255],u32=n=>[...u16(n),...u16(n>>>16)];
 for(let [name,data] of files){
 let crc=-1;for(const b of data){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 let h=[...u16(20),...u32(0),...u16(0),...u16(33),...u32(~crc),...u32(data.length),...u32(data.length),...u16(name.length),0,0];
 let head=Uint8Array.from([80,75,3,4,...h,...name]),entry=Uint8Array.from([80,75,1,2,20,0,...h,...Array(10).fill(0),...u32(pos),...name]);
 blocks.push(head,data);toc.push(entry);len+=entry.length;pos+=head.length+data.length
 }
 return new Blob([...blocks,...toc,Uint8Array.from([80,75,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(len),...u32(pos),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
