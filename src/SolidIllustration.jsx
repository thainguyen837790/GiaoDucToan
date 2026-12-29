import React,{useEffect,useState} from 'react';
import {useReducedMotion} from 'framer-motion';
import {Play,RotateCcw} from 'lucide-react';
import {numberText} from './calculatorLesson';

const colors=['#92b5e7','#efb098','#f1ce83','#a7cfb4','#c3a7dc','#92c9d6'];
function dimensions(index,v){return index===0?{a:v.a,b:v.a,h:v.a}:v}
function Perimeter({a,b,t}){
  const scale=Math.min(350/a,155/b),w=a*scale,h=b*scale,x=(600-w)/2,y=(240-h)/2+12;
  const p=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const lengths=[a,b,a,b],total=2*(a+b);
  let remaining=total*t,walked=0;
  const edges=p.map((q,i)=>{
    const next=p[(i+1)%4],part=Math.max(0,Math.min(1,remaining/lengths[i]));
    remaining-=lengths[i];walked+=lengths[i]*part;
    return <line key={i} x1={q[0]} y1={q[1]} x2={q[0]+(next[0]-q[0])*part} y2={q[1]+(next[1]-q[1])*part}
      stroke={i%2?'#c36648':'#3159b5'} strokeWidth="5" strokeLinecap="round"/>;
  });
  return <><svg viewBox="0 0 600 250" aria-label="Tô lần lượt bốn cạnh mặt đáy">
    <rect x={x} y={y} width={w} height={h} fill="#e8eefa" stroke="#a2b3d0" strokeWidth="2"/>
    {edges}
    <g fontSize="15" fill="#34435c" textAnchor="middle">
      <text x="300" y={y-10}>{numberText(a)} cm</text><text x="300" y={y+h+23}>{numberText(a)} cm</text>
      <text x={x-9} y={y+h/2+5} textAnchor="end">{numberText(b)} cm</text>
      <text x={x+w+9} y={y+h/2+5} textAnchor="start">{numberText(b)} cm</text>
    </g>
  </svg><p className="calc-stage-caption">Tổng độ dài đã đi <b>{numberText(walked)} cm</b>. Cộng hai cạnh dài và hai cạnh rộng.</p></>;
}
function Net({a,b,h,t,index}){
  const scale=Math.min(520/(2*(a+b)),220/(h+2*b));
  const w=a*scale,d=b*scale,ht=h*scale,total=2*(w+d),x=(600-total)/2,y=(270-(ht+2*d))/2+d;
  const faces=[
    [x,y,w,ht,a*h,'Dài × cao'],[x+w,y,d,ht,b*h,'Rộng × cao'],
    [x+w+d,y,w,ht,a*h,'Dài × cao'],[x+2*w+d,y,d,ht,b*h,'Rộng × cao'],
    [x,y-d,w,d,a*b,'Đáy'],[x,y+ht,w,d,a*b,'Mặt trên']
  ];
  const count=Math.min(6,t*6);
  const area=faces.reduce((sum,f,i)=>sum+f[4]*Math.max(0,Math.min(1,count-i)),0);
  return <><svg viewBox="0 0 600 270" aria-label="Trải sáu mặt hình khối và tô từng mặt">
    {faces.map(([fx,fy,fw,fh,s,label],i)=><g key={i}>
      <rect x={fx} y={fy} width={fw} height={fh} fill="#f3eee4"/>
      <rect x={fx} y={fy} width={fw*Math.max(0,Math.min(1,count-i))} height={fh} fill={colors[i]}/>
      <rect x={fx} y={fy} width={fw} height={fh} fill="none" stroke="#79684f" strokeWidth="1.5"/>
      {fw>38&&fh>22&&<text x={fx+fw/2} y={fy+fh/2+4} textAnchor="middle" fontSize={Math.min(14,fw/5,fh/2)} fill="#293750">{index===0?'Mặt '+(i+1):label}</text>}
    </g>)}
  </svg><p className="calc-stage-caption">Diện tích các mặt đã tô <b>{numberText(area)} cm²</b>. {index===0?'Sáu mặt vuông bằng nhau.':'Có ba cặp mặt đối diện bằng nhau.'}</p></>;
}
function Volume({a,b,h,t}){
  const project=(x,y,z)=>[(x-z)*.866,(x+z)*.42-y];
  const corners=[project(0,0,0),project(a,0,0),project(a,0,b),project(0,0,b),
    project(0,h,0),project(a,h,0),project(a,h,b),project(0,h,b)];
  const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const scale=Math.min(380/(maxX-minX),190/(maxY-minY));
  const map=([x,y])=>[300+(x-(minX+maxX)/2)*scale,125+(y-(minY+maxY)/2)*scale];
  const p=(x,y,z)=>map(project(x,y,z));
  const poly=(points,fill,key)=> <polygon key={key} points={points.map(q=>q.join(',')).join(' ')} fill={fill} stroke="#53709c" strokeWidth="1.5" strokeLinejoin="round"/>;
  const level=h*t,top=y=>[p(0,y,0),p(a,y,0),p(a,y,b),p(0,y,b)];
  return <><svg viewBox="0 0 600 250" aria-label="Đổ đầy hình khối từ đáy lên theo chiều cao">
    {poly([p(0,0,0),p(a,0,0),p(a,0,b),p(0,0,b)],'#e2e9f6','base')}
    {t>0&&<>
      {poly([p(a,0,0),p(a,0,b),p(a,level,b),p(a,level,0)],'#739bd5','right')}
      {poly([p(0,0,b),p(a,0,b),p(a,level,b),p(0,level,b)],'#a9c4ed','front')}
      {poly(top(level),'#d5e5fa','top')}
    </>}
    <g fill="none" stroke="#788ba8" strokeDasharray="5 4" strokeWidth="1.7">
      <polygon points={top(h).map(q=>q.join(',')).join(' ')}/>
      {[[0,0],[a,0],[a,b],[0,b]].map(([x,z],i)=><line key={i} x1={p(x,0,z)[0]} y1={p(x,0,z)[1]} x2={p(x,h,z)[0]} y2={p(x,h,z)[1]}/>)}
    </g>
  </svg><p className="calc-stage-caption">Thể tích đã lấp đầy <b>{numberText(a*b*h*t)} cm³</b>. Diện tích đáy × chiều cao.</p></>;
}
export function SolidIllustration({index,mode,lesson}){
  const reduced=useReducedMotion(),[token,setToken]=useState(0),[t,setT]=useState(0);
  useEffect(()=>{
    if(!token)return;
    if(reduced){setT(1);return}
    let frame,start;
    const tick=now=>{if(start===undefined)start=now;const next=Math.min(1,(now-start)/4000);setT(next);if(next<1)frame=requestAnimationFrame(tick)};
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[token,reduced]);
  const d=dimensions(index,lesson.v);
  return <section className="calc-stage"><div className="calc-stage-head"><h3>Minh họa cách tính</h3>
    <button className="calc-outline-button" onClick={()=>{setT(0);setToken(n=>n+1)}}>{t===1?<RotateCcw size={17}/>:<Play size={17}/>} {t===1?'Xem lại':'Xem minh họa'}</button>
  </div><div className="calc-stage-art">
    {mode==='p'?<Perimeter {...d} t={t}/>:mode==='s'?<Net {...d} t={t} index={index}/>:<Volume {...d} t={t}/>}
  </div><p className="calc-stage-caption"><b>{lesson.formula}</b></p></section>;
}
