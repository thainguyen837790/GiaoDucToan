import React,{useRef,useState} from 'react';
import {RotateCcw,RotateCw,ZoomIn,ZoomOut,Move,Pencil,Check} from 'lucide-react';
import {solids,solidDefaults,solidFaces,projectSolid} from './solidGeometry';
import {format} from './geometry';
import {SolidDrawing} from './SolidDrawing';

const palette=['#3863cf','#bf8430'],papers=['#e3e9fb','#f6e6c6'];
const initialYaw=.65,initialPitch=.36;
function shade(hex,light){
  const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
  return 'rgb('+rgb.map(v=>Math.round(light<.55?v*(.54+light*.84):v+(255-v)*(light-.55)*1.25)).join(',')+')';
}
export function SolidArt({index,dimensions=solidDefaults(index),yaw=initialYaw,pitch=initialPitch,zoom=1,thumbnail=false,...events}){
  const faces=solidFaces(index,dimensions),projected=projectSolid(faces,yaw,pitch);
  const radius=Math.max(1,...faces.flat().map(p=>Math.hypot(...p)));
  const scale=135/radius*zoom,color=palette[index];
  return <svg viewBox="0 0 480 320" aria-hidden={thumbnail||undefined} {...events}>
    {!thumbnail&&<ellipse cx="240" cy="291" rx={85*zoom} ry={9*zoom} fill="#8b795e" opacity=".13"/>}
    {projected.map((face,i)=><polygon key={i}
      points={face.vertices.map(([x,y])=>[240+x*scale,160-y*scale].join(',')).join(' ')}
      fill={shade(color,face.light)} stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>)}
  </svg>;
}
export function SolidLab(){
  const [index,setIndex]=useState(0),[dimensions,setDimensions]=useState(()=>solidDefaults(0));
  const [yaw,setYaw]=useState(initialYaw),[pitch,setPitch]=useState(initialPitch),[zoom,setZoom]=useState(1);
  const [drawing,setDrawing]=useState(false),[ready,setReady]=useState(false),[revision,setRevision]=useState(0);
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
            className="solid-board" role="img" tabIndex={0} aria-label={'Xoay '+solids[index].name+' bằng kéo hoặc phím mũi tên'}
            onPointerDown={down} onPointerMove={move} onPointerUp={()=>pointer.current=null} onPointerCancel={()=>pointer.current=null} onKeyDown={key}/>}
        </div>
        <p className="lab-paper-caption">{drawing?(ready?'Nhấn Xong vẽ để xem và xoay hình.':index===0?'Chọn hai góc đối diện của đáy vuông để tạo hình lập phương.':'Chọn hai góc đối diện của đáy, sau đó chọn chiều cao phía trên đáy.'):'Kéo trên hình để xoay theo mọi hướng. Nhấn Tự vẽ để tạo hình mới.'}</p>
      </section>
      <aside className="lab-notebook"><div className="notebook-title"><Move size={20}/><h2>Sổ tay hình khối</h2></div>
        <div className="solid-dimensions"><h3>Kích thước</h3>
          {solids[index].fields.map(([key,label])=><label key={key}>{label} (cm)
            <input type="number" min="1" max="30" step=".5" value={dimensions[key]} disabled={drawing}
              onChange={e=>{const n=Number(e.target.value);if(n>=1&&n<=30)setDimensions(d=>({...d,[key]:n}))}}/>
          </label>)}
        </div>
        <div className="notebook-measures"><h3>Số đo</h3>
          {drawing?<p>Hoàn tất bản vẽ để cập nhật số đo.</p>:<>
          <div><span>Diện tích toàn phần</span><b>{format(area)} cm²</b></div>
          <div><span>Thể tích</span><b>{format(volume)} cm³</b></div></>}
        </div>
      </aside>
    </div>
  </>;
}
