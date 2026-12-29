import React,{useState} from 'react';
import {drawView,drawProject,groundPoint,drawnBase,solidFaces,projectSolid} from './solidGeometry';

export function SolidDrawing({index,color,shade,onReady}){
  const [stage,setStage]=useState('start'),[start,setStart]=useState(null);
  const [end,setEnd]=useState(null),[height,setHeight]=useState(4),[cursor,setCursor]=useState(null);
  function position(e){
    const svg=e.currentTarget,point=svg.createSVGPoint();
    point.x=e.clientX;point.y=e.clientY;
    const p=point.matrixTransform(svg.getScreenCTM().inverse());
    return [Math.max(0,Math.min(480,p.x)),Math.max(0,Math.min(320,p.y))];
  }
  function heightAt(p,base){
    const y=drawProject([base.center[0],0,base.center[1]])[1];
    return Math.max(1,Math.min(12,Math.round((y-p[1])/(drawView.scale*Math.cos(drawView.pitch))*2)/2));
  }
  function move(e){
    const p=position(e);setCursor(p);
    if(stage==='base')setEnd(groundPoint(p));
    if(stage==='height'&&start&&end)setHeight(heightAt(p,drawnBase(index,start,end)));
  }
  function click(e){
    if(stage==='ready')return;
    const p=position(e),g=groundPoint(p);setCursor(p);
    if(stage==='start'){setStart(g);setEnd(g);setStage('base');return}
    if(stage==='base'){
      if(Math.hypot(g[0]-start[0],g[1]-start[1])<1)return;
      setEnd(g);
      const base=drawnBase(index,start,g);
      if(index===0){setStage('ready');onReady(base.dimensions)}
      else setStage('height');
      return;
    }
    if(stage==='height'){
      const base=drawnBase(index,start,end),h=heightAt(p,base);
      setHeight(h);setStage('ready');onReady({...base.dimensions,h});
    }
  }
  const base=start&&end&&stage!=='start'?drawnBase(index,start,end):null;
  const show=base&&(stage!=='base'||Math.hypot(end[0]-start[0],end[1]-start[1])>=1);
  const dimensions=base?{...base.dimensions,...(index===1?{h:height}:{})}:null;
  const h=index===0?dimensions?.a:height;
  const center=base?drawProject([base.center[0],h/2,base.center[1]]):[240,160];
  const faces=show?projectSolid(solidFaces(index,dimensions),drawView.yaw,drawView.pitch):[];
  const ground=start?drawProject([start[0],0,start[1]]):null;
  return <svg viewBox="0 0 480 320" className="solid-board solid-drawing-board" role="img"
    aria-label="Bản vẽ hình khối. Chọn điểm đầu, góc đối diện và chiều cao nếu cần."
    onPointerMove={move} onPointerDown={click}>
    {stage==='start'&&<text x="240" y="160" textAnchor="middle" fill="#64748b" fontSize="13">Chọn điểm đầu của đáy</text>}
    {stage==='base'&&ground&&cursor&&<line x1={ground[0]} y1={ground[1]} x2={cursor[0]} y2={cursor[1]} stroke={color} strokeDasharray="4 4"/>}
    {faces.map((face,i)=><polygon key={i}
      points={face.vertices.map(([x,y])=>[center[0]+x*drawView.scale,center[1]-y*drawView.scale].join(',')).join(' ')}
      fill={shade(color,face.light)} stroke={color} strokeWidth="1.7" strokeLinejoin="round"/>)}
    {ground&&stage==='base'&&<circle cx={ground[0]} cy={ground[1]} r="3.5" fill={color}/>}
    {base&&stage==='height'&&<line
      x1={drawProject([base.center[0],0,base.center[1]])[0]}
      y1={drawProject([base.center[0],0,base.center[1]])[1]}
      x2={drawProject([base.center[0],height,base.center[1]])[0]}
      y2={drawProject([base.center[0],height,base.center[1]])[1]}
      stroke={color} strokeDasharray="4 4" strokeWidth="1.5"/>}
    {show&&<text x={Math.min(460,Math.max(20,center[0]))} y={Math.min(310,center[1]+Math.max(dimensions.a,dimensions.b||0)*4+18)}
      textAnchor="middle" fontSize="12" fill="#334155">{index===0?'Cạnh '+dimensions.a+' cm':dimensions.a+' × '+dimensions.b+' × '+height+' cm'}</text>}
  </svg>;
}
