const encoder=new TextEncoder(),decoder=new TextDecoder();
const xml=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function crc(bytes){
  let n=0xffffffff;
  for(const b of bytes){n^=b;for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)}
  return (n^0xffffffff)>>>0;
}
function zip(files){
  const parts=[],central=[];let offset=0,size=0;
  function header(length){const a=new Uint8Array(length);return [a,new DataView(a.buffer)]}
  for(const [name,content] of Object.entries(files)){
    const n=encoder.encode(name),b=encoder.encode(content),sum=crc(b);
    const [h,v]=header(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,sum,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true);
    const [c,w]=header(46);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint32(16,sum,true);w.setUint32(20,b.length,true);w.setUint32(24,b.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);
    parts.push(h,n,b);central.push(c,n);offset+=h.length+n.length+b.length;size+=c.length+n.length;
  }
  const [end,e]=header(22);e.setUint32(0,0x06054b50,true);e.setUint16(8,Object.keys(files).length,true);e.setUint16(10,Object.keys(files).length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);
  return new Blob([...parts,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function column(i){let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s}
export function workbook(rows){
  const sheet=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>'<c r="'+column(j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('')+'</row>').join('');
  return zip({
    '[Content_Types].xml':'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Bang diem" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml':'<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+sheet+'</sheetData></worksheet>'
  });
}
export function downloadWorkbook(rows,name){
  const url=URL.createObjectURL(workbook(rows)),a=document.createElement('a');a.href=url;a.download=name+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function readNames(file){
  if(file.name.toLowerCase().endsWith('.csv'))return (await file.text()).replace(/^\uFEFF/,'').split(/\r?\n/).map(s=>s.split(/[;,]/)[0].replace(/^"|"$/g,'').trim()).filter(Boolean);
  if(!file.name.toLowerCase().endsWith('.xlsx'))throw Error('Chọn tệp .xlsx hoặc .csv.');
  const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer),files={};
  let end=bytes.length-22;
  while(end>=Math.max(0,bytes.length-65557)&&v.getUint32(end,true)!==0x06054b50)end--;
  if(end<0||v.getUint32(end,true)!==0x06054b50)throw Error('Không đọc được tệp Excel.');
  let pos=v.getUint32(end+16,true),count=v.getUint16(end+10,true);
  for(let i=0;i<count;i++){
    if(v.getUint32(pos,true)!==0x02014b50)throw Error('Tệp Excel không hợp lệ.');
    const method=v.getUint16(pos+10,true),size=v.getUint32(pos+20,true),nl=v.getUint16(pos+28,true),el=v.getUint16(pos+30,true),cl=v.getUint16(pos+32,true),off=v.getUint32(pos+42,true);
    const name=decoder.decode(bytes.slice(pos+46,pos+46+nl));
    if(name==='xl/sharedStrings.xml'||name==='xl/worksheets/sheet1.xml'){
      const start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true);
      let raw=bytes.slice(start,start+size);
      if(method===8){
        const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        raw=new Uint8Array(await new Response(stream).arrayBuffer());
      }else if(method!==0)throw Error('Kiểu nén Excel chưa hỗ trợ.');
      files[name]=decoder.decode(raw);
    }
    pos+=46+nl+el+cl;
  }
  const parse=s=>new DOMParser().parseFromString(s||'','application/xml');
  const shared=files['xl/sharedStrings.xml']?[...parse(files['xl/sharedStrings.xml']).getElementsByTagName('si')].map(n=>n.textContent):[];
  const doc=parse(files['xl/worksheets/sheet1.xml']);
  return [...doc.getElementsByTagName('row')].map(row=>{
    const c=[...row.getElementsByTagName('c')].find(c=>/^A\d+$/.test(c.getAttribute('r')||''));
    if(!c)return '';
    const val=c.getElementsByTagName('v')[0]?.textContent||'';
    return (c.getAttribute('t')==='s'?shared[Number(val)]:c.getAttribute('t')==='inlineStr'?c.textContent:val)?.trim()||'';
  }).filter(Boolean);
}
