import React,{useId,useRef,useState} from 'react';
import {RotateCcw,RotateCw,ZoomIn,ZoomOut,Move} from 'lucide-react';
import {solids,solidDefaults,solidFaces,projectSolid} from './solidGeometry';
import {format} from './geometry';

const palette=['#3863cf','#bf8430','#278467','#8b61a9','#c05e47','#387f9c','#ad7a25'];
const papers=['#e3e9fb','#f6e6c6','#deece2','#ece2f2','#f5e0d8','#dcebf0','#f5e9cf'];
const initialYaw=.65,initialPitch=.36;
function shade(hex,light){
  const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16));
  return 'rgb('+rgb.map(v=>Math.round(light<.55?v*(.54+light*.84):v+(255-v)*(light-.55)*1.25)).join(',')+')';
}
export function SolidArt({index,dimensions=solidDefaults(index),yaw=initialYaw,pitch=initialPitch,zoom=1,thumbnail=false,...events}){
  const id=useId().replace(/:/g,'');
  const faces=solidFaces(index,dimensions),projected=projectSolid(faces,yaw,pitch);
  const radius=Math.max(1,...faces.flat().map(p=>Math.hypot(...p)));
  const scale=135/radius*zoom,color=palette[index];
  return <svg viewBox="0 0 480 320" aria-hidden={thumbnail||undefined} {...events}>
    <defs><radialGradient id={id+'sphere'} cx="32%" cy="25%" r="78%">
      <stop offset="0%" stopColor="#fff8df"/><stop offset="35%" stopColor={shade(color,.85)}/>
      <stop offset="76%" stopColor={color}/><stop offset="100%" stopColor={shade(color,.12)}/>
    </radialGradient></defs>
    {!thumbnail&&<ellipse cx="240" cy="291" rx={85*zoom} ry={9*zoom} fill="#8b795e" opacity=".13"/>}
    {index===6?<g>
      <circle cx="240" cy="160" r={112*zoom} fill={'url(#'+id+'sphere)'} stroke={color} strokeWidth="2"/>
      {!thumbnail&&<ellipse cx="240" cy="160" rx={112*zoom} ry={Math.max(2,Math.abs(Math.sin(pitch))*112*zoom)}
        fill="none" stroke="#fff" strokeOpacity=".58" strokeDasharray="5 5" strokeWidth="1.5"/>}
    </g>:projected.map((face,i)=>{
      const fill=shade(color,face.light);
      const points=face.vertices.map(([x,y])=>[240+x*scale,160-y*scale].join(',')).join(' ');
      const curved=index>=4,cap=curved&&face.vertices.length>4;
      return <polygon key={i} points={points} fill={fill} stroke={!curved||cap?color:fill}
        strokeWidth={!curved?1.8:cap?1.6:.8} strokeLinejoin="round"/>;
    })}
  </svg>;
}
export function SolidLab(){
  const [index,setIndex]=useState(0),[dimensions,setDimensions]=useState(()=>solidDefaults(0));
  const [yaw,setYaw]=useState(initialYaw),[pitch,setPitch]=useState(initialPitch),[zoom,setZoom]=useState(1);
  const pointer=useRef(null);
  const [area,volume]=solids[index].measure(dimensions);
  function select(i){setIndex(i);setDimensions(solidDefaults(i));resetView()}
  function resetView(){setYaw(initialYaw);setPitch(initialPitch);setZoom(1)}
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
        {[[RotateCw,'Xoay',()=>setYaw(v=>v+.26)],[ZoomIn,'Phóng to',()=>setZoom(v=>Math.min(1.35,v+.1))],
          [ZoomOut,'Thu nhỏ',()=>setZoom(v=>Math.max(.6,v-.1))],[RotateCcw,'Đặt lại',resetView]]
          .map(([Icon,label,fn])=><button key={label} onClick={fn}><Icon size={19}/><span>{label}</span></button>)}
      </div></aside>
      <section className="lab-paper-wrap">
        <div className="lab-paper-heading"><div><span className="lab-kicker">KHÔNG GIAN 3D</span><h2>{solids[index].name}</h2></div><Move size={19}/></div>
        <div className="lab-paper solid-paper"><span className="paper-tape tape-left"/><span className="paper-tape tape-right"/>
          <SolidArt index={index} dimensions={dimensions} yaw={yaw} pitch={pitch} zoom={zoom}
            className="solid-board" role="img" tabIndex={0} aria-label={'Xoay '+solids[index].name+' bằng kéo hoặc phím mũi tên'}
            onPointerDown={down} onPointerMove={move} onPointerUp={()=>pointer.current=null} onPointerCancel={()=>pointer.current=null} onKeyDown={key}/>
        </div>
        <p className="lab-paper-caption">Kéo trên hình để xoay theo mọi hướng.</p>
      </section>
      <aside className="lab-notebook"><div className="notebook-title"><Move size={20}/><h2>Sổ tay hình khối</h2></div>
        <div className="solid-dimensions"><h3>Kích thước</h3>
          {solids[index].fields.map(([key,label])=><label key={key}>{label} (cm)
            <input type="number" min="1" max="30" step=".5" value={dimensions[key]}
              onChange={e=>{const n=Number(e.target.value);if(n>=1&&n<=30)setDimensions(d=>({...d,[key]:n}))}}/>
          </label>)}
        </div>
        <div className="notebook-measures"><h3>Số đo</h3>
          <div><span>Diện tích toàn phần</span><b>{format(area)} cm²</b></div>
          <div><span>Thể tích</span><b>{format(volume)} cm³</b></div>
        </div>
      </aside>
    </div>
  </>;
}
