import React,{useRef} from 'react';
export function DrawingView({drawing=[]}){
  return drawing.length?<svg viewBox="0 0 400 180" className="desk-drawing" aria-label="Hình vẽ minh họa">
    {drawing.map((line,i)=><polyline key={i} points={line.map(p=>p.join(',')).join(' ')} fill="none" stroke="#2f5bd3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>)}
  </svg>:null;
}
export function DrawingEditor({drawing=[],onChange}){
  const current=useRef(null),lines=useRef(drawing);
  function point(e){const r=e.currentTarget.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(400,(e.clientX-r.left)*400/r.width))),Math.round(Math.max(0,Math.min(180,(e.clientY-r.top)*180/r.height)))]}
  function start(e){e.currentTarget.setPointerCapture(e.pointerId);current.current=[point(e)];lines.current=[...drawing,current.current];onChange(lines.current)}
  function move(e){if(!current.current)return;current.current=[...current.current,point(e)];lines.current=[...lines.current.slice(0,-1),current.current];onChange(lines.current)}
  return <div className="desk-form"><span>Vẽ hình minh họa bằng chuột hoặc cảm ứng</span>
    <svg className="desk-drawing-editor" viewBox="0 0 400 180" onPointerDown={start} onPointerMove={move} onPointerUp={()=>{current.current=null}} onPointerCancel={()=>{current.current=null}}>
      {drawing.map((line,i)=><polyline key={i} points={line.map(p=>p.join(',')).join(' ')} fill="none" stroke="#2f5bd3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>)}
    </svg><button onClick={()=>onChange([])}>Xóa hình vẽ</button></div>;
}
