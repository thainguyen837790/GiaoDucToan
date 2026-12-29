import React,{useEffect,useId,useState} from 'react';
import {useReducedMotion} from 'framer-motion';
import {Play,RotateCcw} from 'lucide-react';
import {alongPolygon,polygonPath} from './calculatorDiagram';
import {numberText} from './calculatorLesson';
const ink='#3159b5',coral='#d77555',gold='#d9a044',green='#499674';
function Ant({point,angle}){
  return <g transform={'translate('+point[0]+' '+point[1]+') rotate('+angle+')'} fill="#6b4931" stroke="#6b4931" strokeWidth="1.5">
    <path d="M-4 -2l-5-5m5 9-5 5M1-2l2-5m-2 9 2 5M6-2l4-5m-4 9 4 5M10-2l4-4m-4 5 5-2" fill="none" strokeLinecap="round"/>
    <ellipse cx="-7" cy="0" rx="4.8" ry="3.5"/><circle cx="0" cy="0" r="3"/><circle cx="7" cy="0" r="3.8"/>
  </g>;
}
function Trace({diagram,t}){
  const {points,circle}=diagram;
  if(circle){
    const r=48,x=65+2*3.14*r*t,y=112;
    return <svg viewBox="0 0 600 210" aria-label="Hình tròn lăn một vòng trên đường thẳng">
      <path d={'M65 160H'+(65+2*3.14*r)} stroke="#a78b64" strokeWidth="2" strokeDasharray="5 4"/>
      <g transform={'translate('+x+' '+y+') rotate('+360*t+')'}>
        <circle r={r} fill="#e8eefd" stroke={ink} strokeWidth="2.5"/><path d={'M0 0v'+r} stroke={ink} strokeWidth="2"/>
        <circle cy={r} r="4" fill={coral}/><circle r="3" fill={ink}/>
      </g><path d={'M65 175v-9m'+(2*3.14*r)+' 0v9'} stroke="#8a775c" strokeWidth="1.5"/>
      <text x="300" y="195" textAnchor="middle" fill="#526078" fontSize="15">Quãng đường của một vòng lăn</text>
    </svg>;
  }
  const at=alongPolygon(points,t);
  return <svg viewBox="0 0 600 400" aria-label="Chú kiến đi quanh từng cạnh">
    <path d={polygonPath(points)} fill="#e8eefa" stroke="#a8b7d3" strokeWidth="3"/>
    {points.map((a,i)=>{
      const b=points[(i+1)%points.length],f=i<at.index?1:i===at.index?at.f:0;
      return <line key={i} x1={a[0]} y1={a[1]} x2={a[0]+(b[0]-a[0])*f} y2={a[1]+(b[1]-a[1])*f}
        stroke={i%2?coral:ink} strokeWidth="5" strokeLinecap="round"/>;
    })}
    <Ant point={at.point} angle={at.angle}/>
  </svg>;
}
function Cells({diagram,lesson,t}){
  const id=useId().replace(/:/g,'')+'-cells';
  const {a,b}=lesson.v,w=a,h=b??a,p=diagram.points;
  if(w>28||h>28||Math.ceil(w)*Math.ceil(h)>420)return <div className="calc-illustration-note">Số đo lớn nên em hãy dùng phép nhân để đếm số ô.</div>;
  const scale=diagram.scale,left=p[0][0],bottom=p[0][1],cols=Math.ceil(w),rows=Math.ceil(h),cells=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const cw=Math.min(1,w-x)*scale,ch=Math.min(1,h-y)*scale;
    cells.push(<rect key={x+','+y} x={left+x*scale} y={bottom-y*scale-ch} width={cw} height={ch}
      fill={(cells.length+.5)/ (cols*rows)<=t?'#92b5e7':'#f5f0e5'} stroke="#6282b5" strokeWidth=".8"/>);
  }
  return <svg viewBox="0 0 600 400" aria-label="Lấp dần các ô vuông một xăng-ti-mét vuông">
    <defs><clipPath id={id}><path d={polygonPath(p)}/></clipPath></defs>
    <g clipPath={'url(#'+id+')'}>{cells}</g><path d={polygonPath(p)} fill="none" stroke={ink} strokeWidth="2"/>
  </svg>;
}
function rotatePoint(p,center,angle){
  const x=p[0]-center[0],y=p[1]-center[1],c=Math.cos(angle),s=Math.sin(angle);
  return [center[0]+x*c-y*s,center[1]+x*s+y*c];
}
const poly=(p,fill,key)=> <polygon key={key} points={p.map(q=>q.join(',')).join(' ')} fill={fill} stroke="#80694d" strokeWidth="1.6" strokeLinejoin="round"/>;
function CircleArea({t}){
  const angle=-Math.PI/2+Math.PI*2*t,x=150+57*Math.cos(angle),y=75+57*Math.sin(angle);
  return <div className="calc-circle-area"><svg viewBox="0 0 300 150">
    <circle cx="150" cy="75" r="57" fill="#f5f0e5" stroke="#ae7b2f" strokeWidth="2"/>
    {t>=1?<circle cx="150" cy="75" r="56" fill="#f6df9e"/>:t>0&&<path d={'M150 75 L150 18 A57 57 0 '+(t>.5?1:0)+' 1 '+x+' '+y+' Z'} fill="#f6df9e"/>}
    <path d="M150 75h57" stroke="#98682b" strokeDasharray="4 3" strokeWidth="2"/><circle cx="150" cy="75" r="3" fill="#98682b"/>
  </svg><p>Diện tích hình tròn bằng bán kính nhân bán kính nhân 3,14.</p></div>;
}
function Cut({shape,t}){
  let pieces,caption;
  if(shape===0){
    const a=[60,143],b=[194,143],c=[107,39],center=[(b[0]+c[0])/2,(b[1]+c[1])/2];
    pieces=[poly([a,b,c],'#a8c3ed',0),poly([a,b,c].map(p=>rotatePoint(p,center,Math.PI*t)),'#e9aa8e',1)];
    caption='Ghép hai tam giác bằng nhau thành hình bình hành. Diện tích mỗi tam giác bằng một nửa.';
  }else if(shape===4){
    pieces=[poly([[100,39],[258,39],[213,143],[100,143]],'#a8c3ed',0),
      poly([[55+158*t,143],[100+158*t,39],[100+158*t,143]],'#e9aa8e',1)];
    caption='Cắt phần tam giác bên trái, chuyển sang bên phải để ghép thành hình chữ nhật.';
  }else if(shape===5){
    const p=[[48,143],[195,143],[165,55],[88,55]],center=[180,99];
    pieces=[poly(p,'#a8c3ed',0),poly(p.map(q=>rotatePoint(q,center,Math.PI*t)),'#e9aa8e',1)];
    caption='Hai hình thang bằng nhau ghép thành hình bình hành có đáy bằng tổng hai đáy.';
  }else{
    const center=[89,91],left=[29,91],right=[149,91],top=[89,36],bottom=[89,146];
    const parts=[
      [[center,right,top],[240,56],180],[[center,left,bottom],[180,111],180],
      [[center,left,top],[300,111],0],[[center,right,bottom],[240,56],0]
    ];
    pieces=parts.map(([p,target,deg],i)=>{
      const c=[center[0]+(target[0]-center[0])*t,center[1]+(target[1]-center[1])*t];
      return poly(p.map(q=>rotatePoint(q,center,deg*Math.PI/180*t)).map(q=>[q[0]+c[0]-center[0],q[1]+c[1]-center[1]]),['#a8c3ed','#e9aa8e','#f2ce83','#a7cfb4'][i],i);
    });
    caption='Cắt theo hai đường chéo rồi ghép thành hình chữ nhật có chiều cao bằng nửa đường chéo n.';
  }
  return <><svg viewBox="0 0 340 180" aria-label="Minh họa cắt ghép hình">{pieces}</svg><p className="calc-stage-caption">{caption}</p></>;
}
export function CalculatorIllustration({shape,mode,diagram,lesson}){
  const reduced=useReducedMotion(),[token,setToken]=useState(0),[t,setT]=useState(0);
  useEffect(()=>{
    if(!token)return;
    if(reduced){setT(1);return}
    let frame,start;
    const tick=now=>{if(start===undefined)start=now;const next=Math.min(1,(now-start)/3400);setT(next);if(next<1)frame=requestAnimationFrame(tick)};
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[token,reduced]);
  const trace=mode==='p'&&!diagram.circle?alongPolygon(diagram.points,t):null;
  function play(){setT(0);setToken(n=>n+1)}
  return <section className="calc-stage"><div className="calc-stage-head"><h3>Minh họa cách tính</h3>
    <button className="calc-outline-button" onClick={play}>{t===1?<RotateCcw size={17}/>:<Play size={17}/>} {t===1?'Xem lại':'Xem minh họa'}</button></div>
    <div className="calc-stage-art">
      {mode==='p'?<Trace diagram={diagram} t={t}/>:
       shape===1||shape===2?<Cells diagram={diagram} lesson={lesson} t={t}/>:
       shape===6?<CircleArea t={t}/>:
       <Cut shape={shape} t={t}/>}
    </div>
    {trace&&<p className="calc-stage-caption" aria-live={t===1?'polite':'off'}>Cạnh {trace.index+1} · Tổng đã đi: <b>{numberText(lesson.value*t)} cm</b></p>}
    {mode==='p'&&shape===6&&<p className="calc-stage-caption">Một vòng lăn bằng chu vi hình tròn.</p>}
    {mode==='s'&&(shape===1||shape===2)&&<p className="calc-stage-caption">Mỗi ô đầy có diện tích 1 cm².</p>}
  </section>;
}
