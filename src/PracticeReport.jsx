import React,{useState} from 'react';
import {Printer} from 'lucide-react';
import {practiceBank,shapeNames} from '../shared/practiceBank';
import {Mini} from './Lab';
import {withLocalPractice} from './practiceStorage';
export function PracticeReport({data}){
  const [classId,setClassId]=useState(data.classes[0]?.id||''),[mode,setMode]=useState('wrong'),[key,setKey]=useState(false);
  const group=data.classes.find(c=>c.id===classId);
  const wrong=withLocalPractice(data).attempts.filter(a=>!a.correct&&group?.students.includes(a.student));
  const counts=new Map();
  wrong.forEach(a=>{if(!counts.has(a.question))counts.set(a.question,new Set());counts.get(a.question).add(a.student)});
  const ranked=[...counts.entries()].sort((a,b)=>b[1].size-a[1].size).map(([id,students])=>({q:practiceBank.find(q=>q.id===id),count:students.size})).filter(x=>x.q);
  const sheet=mode==='wrong'?ranked.map(x=>x.q):shapeNames.map((_,i)=>practiceBank.find(q=>q.station===i));
  function answerText(q){
    if(q.type==='match')return q.options.map(i=>shapeNames[i]).join(' · ');
    if(q.type==='shape')return shapeNames[q.answer];
    if(q.type==='number')return String(q.answer).replace('.',',')+' '+q.unit;
    return q.options[q.answer];
  }
  return <section className="practice-report practice-workbench">
    <h2>Câu thường sai của lớp</h2>
    <div className="practice-pills">{data.classes.map(c=><button key={c.id} className={classId===c.id?'chosen':''} onClick={()=>setClassId(c.id)}>{c.name}</button>)}</div>
    {ranked.length?<ol className="practice-report-list">{ranked.map(({q,count})=><li key={q.id}><b>{q.prompt}</b><span>{count} học sinh từng trả lời sai</span></li>)}</ol>:<p>Chưa có câu sai được ghi nhận cho lớp này.</p>}
    <h2>Phiếu bài tập</h2>
    <div className="practice-pills"><button className={mode==='wrong'?'chosen':''} onClick={()=>setMode('wrong')}>Theo câu sai</button><button className={mode==='stations'?'chosen':''} onClick={()=>setMode('stations')}>Mỗi trạm một câu</button></div>
    <label className="practice-check"><input type="checkbox" checked={key} onChange={e=>setKey(e.target.checked)}/> Kèm đáp án</label>
    <button className="practice-primary" disabled={!sheet.length} onClick={()=>{document.body.classList.add('printing-practice');try{window.print()}finally{document.body.classList.remove('printing-practice')}}}><Printer size={18}/> In phiếu bài tập</button>
    <div className="practice-print-sheet">
      <h1>Phiếu luyện tập hình học</h1><p>Lớp {group?.name||'________'} · Họ tên ____________________</p>
      <ol>{sheet.map(q=><li key={q.id}><p>{q.prompt}</p>
        {q.type==='shape'?<div className="print-shapes">{q.options.map(i=><div key={i}><Mini index={i}/> Hình {q.options.indexOf(i)+1}</div>)}</div>:
          q.type==='match'?<div><div className="print-shapes">{[...q.options].reverse().map((id,i)=><div key={id}><Mini index={id}/> Hình {i+1}</div>)}</div><p>Tên để ghép {q.options.map(i=>shapeNames[i]).join(' · ')}</p></div>:
          q.type!=='number'&&<p>{q.options.map((o,i)=><span key={i}>{String.fromCharCode(65+i)}. {o}　</span>)}</p>}
        <p>Trả lời ____________________________________</p></li>)}</ol>
      {key&&<><h2>Đáp án</h2><ol>{sheet.map(q=><li key={q.id}>{answerText(q)}</li>)}</ol></>}
    </div>
  </section>;
}
