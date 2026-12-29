import React,{useEffect,useState} from 'react';
import {format,questions} from './geometry';
import {api,Head} from './shared';
export function Practice({profile,refresh}){
  const [grade,setGrade]=useState('all'),[index,setIndex]=useState(0),[choice,setChoice]=useState(null),[score,setScore]=useState(0),[done,setDone]=useState(false),[error,setError]=useState('');
  const qs=questions.filter(q=>grade==='all'||q.grade===grade),q=qs[index];
  function reset(g=grade){setGrade(g);setIndex(0);setChoice(null);setScore(0);setDone(false);setError('')}
  async function next(){if(index===qs.length-1){try{await api('practice',{student:profile.id,score,total:qs.length});await refresh();setDone(true)}catch(e){setError(e.message)}}else{setIndex(index+1);setChoice(null)}}
  return <><Head title="Luyện tập" desc="Chọn khối lớp và kiểm tra kiến thức từng câu."/><section className="card cardpad stack">
    <label className="field">Khối lớp<select value={grade} onChange={e=>reset(e.target.value)}><option value="all">Tất cả</option>{[3,4,5].map(n=><option key={n} value={String(n)}>Lớp {n}</option>)}</select></label>
    {done?<><div className="result">Hoàn thành! {score}/{qs.length} câu đúng.</div><button className="btn primary" onClick={()=>reset()}>Luyện lại</button></>:<>
      <div className="muted">Câu {index+1} / {qs.length} · {q.level}</div><h3>{q.text}</h3>
      <div>{q.options.map((o,i)=><button key={i} disabled={choice!==null} className={'choice '+(choice!==null?(i===q.answer?'correct':i===choice?'wrong':''):'')} onClick={()=>{setChoice(i);if(i===q.answer)setScore(s=>s+1)}}>{String.fromCharCode(65+i)}. {o}</button>)}</div>
      {choice!==null&&<><div className="hint"><b>{choice===q.answer?'Chính xác!':'Chưa đúng'}</b>{q.why}</div><button className="btn primary" onClick={next}>Tiếp tục →</button></>}{error&&<div className="error">{error}</div>}
    </>}</section></>;
}
export function StudentTasks({profile,data,refresh,initialAssignment,onClear}){
  const [active,setActive]=useState(null),[answers,setAnswers]=useState({}),[error,setError]=useState('');
  const list=data.assignments.filter(a=>a.students.includes(profile.id));
  const result=id=>data.results.find(r=>r.assignment===id&&r.student===profile.id);
  const progress=id=>data.progress.find(r=>r.assignment===id&&r.student===profile.id);
  async function open(a){setError('');setActive(a);setAnswers(progress(a.id)?.answers||{});
    if(!result(a.id))try{await api('progress',{assignment:a.id,student:profile.id,answers:progress(a.id)?.answers||{}});await refresh()}catch(e){setError(e.message)}}
  useEffect(()=>{const a=list.find(item=>item.id===initialAssignment);if(a)open(a);else setActive(null)},[initialAssignment]);
  async function select(i,v){const next={...answers,[i]:v};setAnswers(next);try{await api('progress',{assignment:active.id,student:profile.id,answers:next})}catch(e){setError(e.message)}}
  async function submit(e){e.preventDefault();try{await api('results',{assignment:active.id,student:profile.id,answers:active.questions.map((q,i)=>answers[i])});await refresh();setError('');window.dispatchEvent(new Event('geomath:completed'))}catch(e){setError(e.message)}}
  if(active){const r=result(active.id);return <><Head title={active.title} desc={'Hạn nộp · '+active.deadline}/><section className="card cardpad stack">
    {r?<><div className="result">Điểm: {format(r.score/r.total*10)} / 10</div>{active.questions.map((q,i)=><div className="item" key={i}><b>{q.text}</b><p className="muted">Đã chọn: {q.options[r.answers[i]]}</p><span>{r.answers[i]===q.answer?'Đúng':'Đáp án: '+q.options[q.answer]}</span></div>)}</>:
    <form className="stack" onSubmit={submit}>{active.questions.map((q,i)=><div key={i}><b>Câu {i+1}. {q.text}</b>{q.options.map((o,j)=><label className="choice" key={j}><input type="radio" name={'question-'+i} required checked={answers[i]===j} onChange={()=>select(i,j)}/> {o}</label>)}</div>)}<button className="btn primary">Nộp bài</button></form>}
    {error&&<div className="error">{error}</div>}<button className="btn" onClick={()=>{setActive(null);onClear?.()}}>← Quay lại</button></section></>}
  const history=data.practice.filter(p=>p.student===profile.id).slice().reverse();
  return <><Head title="Bài tập của em" desc="Theo dõi bài được giao và kết quả cá nhân."/><div className="stack">
    {list.length?list.map(a=><section className="card cardpad" key={a.id}><div className="row spread"><h3>{a.title}</h3><span className="pill">{result(a.id)?'Đã hoàn thành':progress(a.id)?'Đang làm':'Chưa làm'}</span></div><p className="muted">{a.topic} · Hạn {a.deadline}</p><button className="btn primary" onClick={()=>open(a)}>{result(a.id)?'Xem kết quả':'Mở bài tập'}</button></section>):<div className="card empty">Chưa có bài tập được giao.</div>}
    <section className="card cardpad"><h3>Lịch sử luyện tập</h3>{history.length?history.map((p,i)=><p key={i}>{new Date(p.date).toLocaleDateString('vi-VN')} · {p.score}/{p.total} câu đúng</p>):<p className="muted">Chưa có kết quả.</p>}</section>
  </div></>;
}
