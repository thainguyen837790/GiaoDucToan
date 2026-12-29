import React,{useState} from 'react';
import {Mini} from './Lab';
import {DrawingView} from './TeacherDrawing';
export function AssignmentInput({question:q,value,onChange}){
  const [picked,setPicked]=useState(null);
  if(q.type==='written')return <label className="task-written">Câu trả lời của em<textarea value={value??''} onChange={e=>onChange(e.target.value)}/></label>;
  if(q.type==='number')return <label className="task-written">Đáp số của em<input inputMode="decimal" value={value??''} onChange={e=>onChange(e.target.value)}/></label>;
  if(q.type==='match'){
    const shuffled=[...q.answer].reverse();
    function assign(i,v){if(v===null)return;const next=Array.isArray(value)?[...value]:Array(q.options.length).fill(null);next.forEach((x,j)=>{if(x===v)next[j]=null});next[i]=v;onChange(next);setPicked(null)}
    return <div className="task-match"><p>Em kéo hoặc chạm một thẻ, rồi chọn vế tương ứng.</p>
      <div className="task-options">{shuffled.map((v,i)=><button key={i} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',v)} className={picked===v?'current':''} onClick={()=>setPicked(v)}>{v}</button>)}</div>
      {q.options.map((v,i)=><button key={i} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();assign(i,e.dataTransfer.getData('text/plain'))}} onClick={()=>assign(i,picked)}>{v} · {value?.[i]||'Chọn thẻ'}</button>)}
    </div>;
  }
  return <div className="task-options">{q.options.map((o,i)=><button key={i} className={value===i?'current':''} onClick={()=>onChange(i)}>{String.fromCharCode(65+i)}. {o}</button>)}</div>;
}
export function QuestionShape({question}){
  return <>{Number.isInteger(question.shape)&&<div className="desk-mini"><Mini index={question.shape}/></div>}<DrawingView drawing={question.drawing}/></>;
}
