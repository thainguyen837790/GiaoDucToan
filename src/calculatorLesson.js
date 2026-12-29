import {shapes} from './geometry.js';
const field=(key,label,short,value)=>({key,label,short,value});
const A=field('a','Cạnh a','a',5),B=field('b','Cạnh b','b',4),C=field('c','Cạnh c','c',3),D=field('d','Cạnh d','d',5);
const base=field('a','Đáy','a',8),height=field('h','Chiều cao','h',4);
const large=field('a','Đáy lớn','a',14),small=field('b','Đáy bé','b',8);
const spec=[
  {p:[field('a','Cạnh a','a',5),field('b','Cạnh b','b',4),field('c','Cạnh c','c',3)],s:[base,height],
    pw:'Chu vi bằng tổng độ dài ba cạnh.',sw:'Diện tích bằng đáy nhân chiều cao rồi chia hai.',pf:'P = a + b + c',sf:'S = a × h : 2'},
  {p:[A],s:[A],pw:'Chu vi bằng cạnh nhân bốn.',sw:'Diện tích bằng cạnh nhân cạnh.',pf:'P = a × 4',sf:'S = a × a'},
  {p:[field('a','Chiều dài','dài',8),field('b','Chiều rộng','rộng',4)],s:[field('a','Chiều dài','dài',8),field('b','Chiều rộng','rộng',4)],
    pw:'Chu vi bằng tổng chiều dài và chiều rộng, nhân hai.',sw:'Diện tích bằng chiều dài nhân chiều rộng.',pf:'P = (dài + rộng) × 2',sf:'S = dài × rộng'},
  {p:[A],s:[field('m','Đường chéo m','m',8),field('n','Đường chéo n','n',6)],
    pw:'Chu vi bằng cạnh nhân bốn.',sw:'Diện tích bằng tích hai đường chéo rồi chia hai.',pf:'P = a × 4',sf:'S = m × n : 2'},
  {p:[field('a','Đáy a','a',8),field('b','Cạnh bên b','b',5)],s:[base,height],
    pw:'Chu vi bằng tổng hai cạnh kề, nhân hai.',sw:'Diện tích bằng đáy nhân chiều cao.',pf:'P = (a + b) × 2',sf:'S = a × h'},
  {p:[large,small,field('c','Cạnh bên c','c',5),field('d','Cạnh bên d','d',5)],s:[large,small,height],
    pw:'Chu vi bằng tổng độ dài bốn cạnh.',sw:'Diện tích bằng tổng hai đáy nhân chiều cao rồi chia hai.',pf:'P = a + b + c + d',sf:'S = (a + b) × h : 2'},
  {p:[field('d','Đường kính','d',10)],s:[field('r','Bán kính','r',5)],
    pw:'Chu vi bằng đường kính nhân ba phẩy mười bốn.',sw:'Diện tích bằng bán kính nhân bán kính nhân ba phẩy mười bốn.',pf:'C = d × 3,14',sf:'S = r × r × 3,14'}
];
export const lessonSpec=(shape,mode)=>spec[shape][mode];
export const numberText=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:Math.abs(n)<1e-8?20:8});
export function parseMeasure(raw){
  const s=String(raw??'').trim();
  if(!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(s))return null;
  const n=Number(s.replace(',','.'));return Number.isFinite(n)&&n>0?n:null;
}
export function defaults(shape,mode){
  return Object.fromEntries(lessonSpec(shape,mode).map(f=>[f.key,String(f.value)]));
}
export function solveLesson(shape,mode,raw){
  const fields=lessonSpec(shape,mode),v={};
  for(const f of fields){const n=parseMeasure(raw[f.key]);if(n===null)throw Error(f.label+' phải là số lớn hơn 0.');v[f.key]=n}
  const {a,b,c,d,h,m,n,r}=v;
  if(shape===0&&mode==='p'&&(a+b<=c||a+c<=b||b+c<=a))throw Error('Ba cạnh chưa tạo được tam giác. Tổng hai cạnh phải lớn hơn cạnh còn lại.');
  if(shape===5){
    if(a<=b)throw Error('Đáy lớn phải dài hơn đáy bé.');
    if(mode==='p'&&(a-b<=Math.abs(c-d)||a-b>=c+d))throw Error('Bốn cạnh chưa tạo được hình thang có chiều cao dương.');
  }
  let value,sub;
  if(mode==='p'){
    switch(shape){
      case 0:value=a+b+c;sub=[a,b,c].map(numberText).join(' + ');break;
      case 1:case 3:value=a*4;sub=numberText(a)+' × 4';break;
      case 2:case 4:value=(a+b)*2;sub='('+numberText(a)+' + '+numberText(b)+') × 2';break;
      case 5:value=a+b+c+d;sub=[a,b,c,d].map(numberText).join(' + ');break;
      case 6:value=d*3.14;sub=numberText(d)+' × 3,14';break;
    }
  }else{
    switch(shape){
      case 0:value=a*h/2;sub=numberText(a)+' × '+numberText(h)+' : 2';break;
      case 1:value=a*a;sub=numberText(a)+' × '+numberText(a);break;
      case 2:value=a*b;sub=numberText(a)+' × '+numberText(b);break;
      case 3:value=m*n/2;sub=numberText(m)+' × '+numberText(n)+' : 2';break;
      case 4:value=a*h;sub=numberText(a)+' × '+numberText(h);break;
      case 5:value=(a+b)*h/2;sub='('+numberText(a)+' + '+numberText(b)+') × '+numberText(h)+' : 2';break;
      case 6:value=r*r*3.14;sub=numberText(r)+' × '+numberText(r)+' × 3,14';break;
    }
  }
  if(!Number.isFinite(value))throw Error('Số đo quá lớn để tính kết quả.');
  const entry=spec[shape],unit=mode==='p'?'cm':'cm²';
  return {v,value,unit,words:mode==='p'?entry.pw:entry.sw,formula:mode==='p'?entry.pf:entry.sf,sub,
    symbol:mode==='p'?(shape===6?'C':'P'):'S'};
}
