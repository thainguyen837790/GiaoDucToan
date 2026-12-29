import React,{useRef,useState} from 'react';
import {RotateCcw,RotateCw,ZoomIn,ZoomOut,Move,Pencil,Check,Eye,Lightbulb} from 'lucide-react';
import {solids,solidDefaults,solidFaces,projectSolid} from './solidGeometry';
import {format} from './geometry';
import {SolidDrawing} from './SolidDrawing';

const palette=['#3863cf','#bf8430'],papers=['#e3e9fb','#f6e6c6'];
const initialYaw=.65,initialPitch=.36;
function shade(hex,light){
  const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
  return 'rgb('+rgb.map(v=>Math.round(light<.55?v*(.54+light*.84):v+(255-v)*(light-.55)*1.25)).join(',')+')';
}
export function SolidArt({index,dimensions=solidDefaults(index),yaw=initialYaw,pitch=initialPitch,zoom=1,thumbnail=false,labels=null,...events}){
  const faces=solidFaces(index,dimensions),projected=projectSolid(faces,yaw,pitch);
  const radius=Math.max(1,...faces.flat().map(p=>Math.hypot(...p)));
  const scale=135/radius*zoom,color=palette[index];
  const map=([x,y])=>[240+x*scale,160-y*scale];
  const key=p=>p.map(n=>Math.round(n*1e6)).join(',');
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
  const rotate=([x,y,z])=>{const u=x*cy+z*sy,w=-x*sy+z*cy;return [u,y*cx-w*sx,y*sx+w*cx]};
  const names=new Map();
  [...faces[0],...faces[1]].forEach((p,i)=>names.set(key(rotate(p)),['A','B','C','D','A′','B′','C′','D′'][i]));
  const vertices=new Map(),edges=new Map();
  for(const face of projected){
    face.vertices.forEach((p,i)=>{
      const q=face.vertices[(i+1)%face.vertices.length],k=key(p),l=key(q);
      vertices.set(k,p);
      const ek=[k,l].sort().join('|');
      edges.set(ek,[p,q]);
    });
  }
  return <svg viewBox="0 0 480 320" aria-hidden={thumbnail||undefined} {...events}>
    {!thumbnail&&<ellipse cx="240" cy="291" rx={85*zoom} ry={9*zoom} fill="#8b795e" opacity=".13"/>}
    {projected.map((face,i)=><polygon key={i}
      points={face.vertices.map(([x,y])=>[240+x*scale,160-y*scale].join(',')).join(' ')}
      fill={shade(color,face.light)} stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>)}
    {labels&&<g pointerEvents="none" className="solid-labels">
      {labels.edges&&[...edges.values()].map(([a,b],i)=>{
        const p=map(a),q=map(b),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;
        const dx=mx-240,dy=my-160,len=Math.hypot(dx,dy)||1;
        return <text key={i} x={mx+dx/len*13} y={my+dy/len*13} textAnchor="middle">{format(Math.hypot(...a.map((v,j)=>v-b[j])))} cm</text>;
      })}
      {labels.names&&[...vertices.entries()].map(([k,p])=>{
        const [x,y]=map(p),dx=x-240,dy=y-160,len=Math.hypot(dx,dy)||1;
        return <text key={k} x={x+dx/len*15} y={y+dy/len*15} textAnchor="middle">{names.get(k)}</text>;
      })}
      {labels.angles&&projected.map((face,i)=>{
        const pts=face.vertices.map(map),x=pts.reduce((s,p)=>s+p[0],0)/pts.length,y=pts.reduce((s,p)=>s+p[1],0)/pts.length;
        return <text key={i} x={x} y={y} textAnchor="middle">90°</text>;
      })}
    </g>}
  </svg>;
}
export function SolidLab(){
  const [index,setIndex]=useState(0),[dimensions,setDimensions]=useState(()=>solidDefaults(0));
  const [yaw,setYaw]=useState(initialYaw),[pitch,setPitch]=useState(initialPitch),[zoom,setZoom]=useState(1);
  const [drawing,setDrawing]=useState(false),[ready,setReady]=useState(false),[revision,setRevision]=useState(0);
  const [edges,setEdges]=useState(true),[angles,setAngles]=useState(true),[names,setNames]=useState(true);
  const pointer=useRef(null),draft=useRef(null);
  const [area,volume]=solids[index].measure(dimensions);
  function resetView(){setYaw(initialYaw);setPitch(initialPitch);setZoom(1)}
  function clearDraft(){draft.current=null;setReady(false);setRevision(v=>v+1)}
  function select(i){setIndex(i);setDimensions(solidDefaults(i));clearDraft();resetView()}
  function toggleDrawing(){
    if(drawing&&ready&&draft.current){setDimensions(draft.current);setDrawing(false);clearDraft();resetView()}
    else if(!drawing){clearDraft();setDrawing(true)}
  }
  function down(e){pointer.current=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)}
  function move(e){
    if(!pointer.current)return;
    const [x,y]=pointer.current;setYaw(v=>v+(e.clientX-x)*.012);setPitch(v=>v+(e.clientY-y)*.012);
    pointer.current=[e.clientX,e.clientY];
  }
  function key(e){
    const delta={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];
    if(!delta)return;e.preventDefault();setYaw(v=>v+delta[0]);setPitch(v=>v+delta[1]);
  }
  return <>
    <div className="lab-tiles solid-tiles">{solids.map((s,i)=><button key={s.name}
      className={'lab-tile '+(index===i?'selected':'')} style={{'--tile-paper':papers[i],'--tile-ink':palette[i]}}
      aria-pressed={index===i} onClick={()=>select(i)}><SolidArt index={i} thumbnail/><span>{s.name}</span></button>)}</div>
    <div className="lab-workspace solid-workspace">
      <aside className="lab-tools"><h2>Dụng cụ</h2><div>
        <button onClick={toggleDrawing} disabled={drawing&&!ready}>{drawing?<Check size={19}/>:<Pencil size={19}/>}<span>{drawing?'Xong vẽ':'Tự vẽ'}</span></button>
        {[[RotateCw,'Xoay',()=>setYaw(v=>v+.26)],[ZoomIn,'Phóng to',()=>setZoom(v=>Math.min(1.35,v+.1))],
          [ZoomOut,'Thu nhỏ',()=>setZoom(v=>Math.max(.6,v-.1))]]
          .map(([Icon,label,fn])=><button key={label} disabled={drawing} onClick={fn}><Icon size={19}/><span>{label}</span></button>)}
        <button onClick={()=>drawing?clearDraft():resetView()}><RotateCcw size={19}/><span>Đặt lại</span></button>
        {drawing&&<button onClick={()=>{setDrawing(false);clearDraft()}}><span>Hủy vẽ</span></button>}
      </div></aside>
      <section className="lab-paper-wrap">
        <div className="lab-paper-heading"><div><span className="lab-kicker">KHÔNG GIAN 3D</span><h2>{solids[index].name}</h2></div><Move size={19}/></div>
        <div className="lab-paper solid-paper"><span className="paper-tape tape-left"/><span className="paper-tape tape-right"/>
          {drawing?<SolidDrawing key={index+'-'+revision} index={index} color={palette[index]} shade={shade}
            onReady={d=>{draft.current=d;setReady(true)}}/>:
          <SolidArt index={index} dimensions={dimensions} yaw={yaw} pitch={pitch} zoom={zoom}
            labels={{edges,angles,names}} className="solid-board" role="img" tabIndex={0} aria-label={'Xoay '+solids[index].name+' bằng kéo hoặc phím mũi tên'}
            onPointerDown={down} onPointerMove={move} onPointerUp={()=>pointer.current=null} onPointerCancel={()=>pointer.current=null} onKeyDown={key}/>}
        </div>
        <p className="lab-paper-caption">{drawing?(ready?'Nhấn Xong vẽ để xem và xoay hình.':index===0?'Chọn hai góc đối diện của đáy vuông để tạo hình lập phương.':'Chọn hai góc đối diện của đáy, sau đó chọn chiều cao phía trên đáy.'):'Kéo trên hình để xoay theo mọi hướng. Nhấn Tự vẽ để tạo hình mới.'}</p>
      </section>
      <aside className="lab-notebook"><div className="notebook-title"><Eye size={20}/><h2>Sổ tay khám phá</h2></div>
        <div className="solid-dimensions"><h3>Kích thước</h3>
          {solids[index].fields.map(([key,label])=><label key={key}>{label} (cm)
            <input type="number" min="1" max="30" step=".5" value={dimensions[key]} disabled={drawing}
              onChange={e=>{const n=Number(e.target.value);if(n>=1&&n<=30)setDimensions(d=>({...d,[key]:n}))}}/>
          </label>)}
        </div>
        <div className="notebook-measures"><h3>Số đo</h3>
          {drawing?<p>Hoàn tất bản vẽ để cập nhật số đo.</p>:<>
          <div><span>Chu vi đáy</span><b>{format(index===0?4*dimensions.a:2*(dimensions.a+dimensions.b))} cm</b></div>
          <div><span>Diện tích toàn phần</span><b>{format(area)} cm²</b></div>
          <div><span>Thể tích</span><b>{format(volume)} cm³</b></div><SolidDetails index={index} dimensions={dimensions}/></>}
        </div>
        <div className="notebook-toggles"><h3>Hiển thị trên giấy</h3>
          {[[edges,setEdges,'Độ dài cạnh'],[angles,setAngles,'Số đo góc'],[names,setNames,'Tên đỉnh']].map(([v,set,label])=>
            <label key={label}><input type="checkbox" checked={v} disabled={drawing} onChange={e=>set(e.target.checked)}/>{label}</label>)}
        </div>
        {!drawing&&<SolidDiscovery key={index} index={index}/>}
      </aside>
    </div>
  </>;
}

function SolidDetails({index,dimensions}){
  const {a,b,h}=index===0?{a:dimensions.a,b:dimensions.a,h:dimensions.a}:dimensions;
  const edges=[['AB',a],['BC',b],['CD',a],['DA',b],['A′B′',a],['B′C′',b],['C′D′',a],['D′A′',b],
    ['AA′',h],['BB′',h],['CC′',h],['DD′',h]];
  return <details><summary>Số đo từng cạnh và góc</summary>
    {edges.map(([name,n])=><p key={name}><span>{name}</span><b>{format(n)} cm</b></p>)}
    <p>Góc trong mỗi mặt là 90°.</p>
  </details>;
}
function SolidDiscovery({index}){
  const questions=index===0?[
    ['Hình lập phương có bao nhiêu mặt?',['4 mặt','6 mặt'],1,'Em đếm cả mặt trên và mặt dưới.','Hình lập phương có 6 mặt vuông bằng nhau.'],
    ['Các cạnh của hình lập phương thế nào?',['Đều bằng nhau','Chỉ hai cạnh bằng nhau'],0,'Em so sánh độ dài các cạnh.','Cả 12 cạnh đều bằng nhau.']
  ]:[
    ['Hình hộp chữ nhật có bao nhiêu cặp mặt đối diện?',['2 cặp','3 cặp'],1,'Em ghép mặt trên với mặt dưới rồi đếm tiếp.','Hình hộp chữ nhật có 3 cặp mặt đối diện bằng nhau.'],
    ['Mỗi góc trong một mặt của hình hộp chữ nhật bằng bao nhiêu?',['90°','180°'],0,'Mỗi mặt là một hình chữ nhật.','Mỗi góc của một mặt hình chữ nhật bằng 90°.']
  ];
  const [q,setQ]=useState(0),[choice,setChoice]=useState(null),[hint,setHint]=useState(false);
  const [prompt,options,answer,tip,end]=questions[q];
  return <div className="lab-discovery"><h3>Câu hỏi khám phá</h3><p>{prompt}</p>
    <div className="lab-answers">{options.map((o,i)=><button key={o} className={choice===i?'chosen':''} onClick={()=>setChoice(i)}>{o}</button>)}</div>
    {choice!==null&&<div className={'lab-conclusion '+(choice===answer?'correct':'retry')} role="status">
      <b>{choice===answer?'Chính xác!':'Em thử lại nhé.'}</b>{choice===answer&&<p>{end}</p>}</div>}
    <button className="lab-hint-button" onClick={()=>setHint(v=>!v)}><Lightbulb size={17}/>{hint?'Ẩn gợi ý':'Gợi ý'}</button>
    {hint&&<p className="lab-hint-text">{tip}</p>}
    <button className="lab-hint-button" onClick={()=>{setQ(v=>(v+1)%questions.length);setChoice(null);setHint(false)}}>Câu tiếp</button>
  </div>;
}
