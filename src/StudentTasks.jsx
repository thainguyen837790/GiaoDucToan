import React,{useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Check,ClipboardPen,Flag,Mail,PenLine,RotateCcw} from 'lucide-react';
import {api} from './shared';
import {Mini} from './Lab';
import {shapeNames} from '../shared/practiceBank';
import {PracticeNotebook} from './PracticeNotebook';
import {AssignmentInput,QuestionShape} from './AssignmentInput';
import {assignmentCorrect,assignmentAnswerText} from '../shared/assignmentAnswer';
const fmt=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:1});
const dateText=d=>d?new Date(d.length===10?d+'T12:00:00':d).toLocaleDateString('vi-VN'):'Chưa đặt hạn';
function deadline(d){
  if(!d)return 'Chưa đặt hạn';
  const today=new Date();today.setHours(0,0,0,0);
  const end=new Date(d.slice(0,10)+'T00:00:00'),days=Math.round((end-today)/86400000);
  if(!Number.isFinite(days))return 'Chưa đặt hạn';
  if(days<0)return 'Quá hạn '+Math.abs(days)+' ngày';
  if(days===0)return 'Hết hạn hôm nay';
  if(days<=2)return 'Sắp hết hạn · còn '+days+' ngày';
  return 'Còn '+days+' ngày';
}
function envelope(index){return <svg viewBox="0 0 112 84" aria-hidden="true">
  <path d="M8 22l48-18 48 18v55H8z" fill="#e6d2ad" stroke="#947c58" strokeWidth="2" strokeLinejoin="round"/>
  <path d="M20 19l72 1-2 43H21z" fill="#fffaf0" stroke="#b9a788" strokeWidth="1.5"/>
  <path d="M8 24l48 31 48-31v53H8z" fill={['#c9d8f2','#e9c891','#c6dfcc','#e1cce5'][index%4]} stroke="#947c58" strokeWidth="2" strokeLinejoin="round"/>
  <path d="M8 77l36-29m60 29L68 48" fill="none" stroke="#947c58" strokeWidth="1.5"/>
  <circle cx="56" cy="54" r="8" fill="#f4b740" stroke="#947c58" strokeWidth="1.5"/>
</svg>}
function EmptyMail(){return <svg viewBox="0 0 150 100" className="task-empty-art" aria-hidden="true">
  <path d="M25 40l50-25 50 25v47H25z" fill="#e8d5b4" stroke="#8f785b" strokeWidth="2"/>
  <path d="M25 40l50 27 50-27v47H25z" fill="#cfdbef" stroke="#8f785b" strokeWidth="2"/>
  <path d="M25 87l38-28m62 28L87 59" stroke="#8f785b" fill="none" strokeWidth="2"/>
</svg>}
const draftKey=(student,id)=>'geomath.task.'+student+'.'+id;
function loadDraft(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
const queues=new Map();
function saveRemote(payload){
  const key=payload.student+'.'+payload.assignment;
  const job=(queues.get(key)||Promise.resolve()).catch(()=>{}).then(()=>api('progress',payload));
  queues.set(key,job);
  return job;
}
function Scratch({strokes,onChange}){
  const current=useRef(null);
  function point(e){const r=e.currentTarget.getBoundingClientRect();return [Math.max(0,Math.min(600,(e.clientX-r.left)/r.width*600)),Math.max(0,Math.min(250,(e.clientY-r.top)/r.height*250))]}
  function start(e){e.currentTarget.setPointerCapture(e.pointerId);current.current=[point(e)];onChange([...strokes,current.current])}
  function move(e){if(!current.current)return;current.current=[...current.current,point(e)];onChange([...strokes.slice(0,-1),current.current])}
  function end(){current.current=null}
  return <details className="task-scratch"><summary>Giấy nháp để vẽ và tính</summary>
    <svg viewBox="0 0 600 250" preserveAspectRatio="none" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} aria-label="Giấy nháp vẽ bằng chuột hoặc cảm ứng">
      <defs><pattern id="task-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#d7dfe9" strokeWidth="1"/></pattern></defs>
      <rect width="600" height="250" fill="url(#task-grid)"/>
      {strokes.map((s,i)=><polyline key={i} points={s.map(p=>p.join(',')).join(' ')} stroke="#2f5bd3" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>)}
    </svg><button onClick={()=>onChange([])}>Xóa giấy nháp</button>
  </details>;
}
function JoinClass({profile,refresh,classes}){
  const [code,setCode]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  async function join(e){
    e.preventDefault();setBusy(true);setMessage('');
    try{
      const group=await api('classes/join',{code,student:profile.id});
      await refresh();setCode('');setMessage('Đã tham gia '+group.name+'.');
    }catch(error){setMessage(error.message)}finally{setBusy(false)}
  }
  return <section className="task-paper task-join">
    <h2>Tham gia lớp học</h2>
    {classes.length?<p>Lớp của em · {classes.map(c=>c.name).join(' · ')}</p>:
      <p>Em hãy nhập mã lớp giáo viên cung cấp để xem bài tập và thông tin lớp.</p>}
    <form onSubmit={join}>
      <label>Mã lớp<input value={code} onChange={e=>setCode(e.target.value)} placeholder="Nhập mã lớp" required maxLength={50}/></label>
      <button className="task-primary" disabled={busy} type="submit">Tham gia lớp</button>
    </form>
    {message&&<p role="status">{message}</p>}
  </section>;
}
export function StudentTasks({profile,data,refresh,initialAssignment,onClear,navigate}){
  const [active,setActive]=useState(null),[draft,setDraft]=useState({answers:{},flags:[],strokes:[]}),[index,setIndex]=useState(0);
  const [confirm,setConfirm]=useState(false),[notebook,setNotebook]=useState(false),[review,setReview]=useState(null),[reviewIndex,setReviewIndex]=useState(0);
  const [tab,setTab]=useState('all'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const classes=data.classes.filter(c=>c.students.includes(profile.id));
  const list=data.assignments.filter(a=>a.students.includes(profile.id));
  const result=id=>data.results.find(r=>r.assignment===id&&r.student===profile.id);
  const progress=id=>data.progress.find(r=>r.assignment===id&&r.student===profile.id);
  const status=a=>result(a.id)?'Đã nộp':progress(a.id)||loadDraft(draftKey(profile.id,a.id))?'Đang làm':'Cần làm';
  function open(a){
    const p=progress(a.id),local=loadDraft(draftKey(profile.id,a.id));
    setDraft(local||{answers:p?.answers||{},flags:p?.flags||[],strokes:p?.strokes||[]});
    setActive(a.id);setIndex(0);setConfirm(false);setNotebook(false);setReview(null);setError('');
  }
  useEffect(()=>{if(initialAssignment){const a=list.find(x=>x.id===initialAssignment);if(a)open(a)}},[initialAssignment]);
  const a=list.find(x=>x.id===active),r=a&&result(a.id),q=a?.questions[index];
  function change(next){
    setDraft(next);
    const key=draftKey(profile.id,active);
    persist(key,next);
  }
  useEffect(()=>{
    if(!active||r)return;
    const timer=setTimeout(()=>{saveRemote({assignment:active,student:profile.id,...draft}).then(()=>refresh()).catch(()=>setError('Đã lưu nháp trên thiết bị. Chưa đồng bộ được với máy chủ.'))},650);
    return()=>clearTimeout(timer);
  },[active,draft,Boolean(r)]);
  function back(){
    if(active&&!r)void saveRemote({assignment:active,student:profile.id,...draft}).then(()=>refresh()).catch(()=>{});
    setActive(null);setReview(null);setConfirm(false);setNotebook(false);setError('');onClear?.();
  }
  function answered(question,i){const v=draft.answers[i];return question.type==='written'||question.type==='number'?typeof v==='string'&&!!v.trim():question.type==='match'?Array.isArray(v)&&v.every(Boolean)&&v.length===question.options.length:Number.isInteger(v)}
  async function submit(){
    if(busy)return;setBusy(true);setError('');
    try{
      await saveRemote({assignment:active,student:profile.id,...draft});
      await api('results',{assignment:active,student:profile.id,answers:a.questions.map((_,i)=>draft.answers[i]??null)});
      try{localStorage.removeItem(draftKey(profile.id,active))}catch{}
      await refresh();setConfirm(false);setNotebook(false);
      window.dispatchEvent(new Event('geomath:completed'));
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  function retry(){
    const wrong=a.questions.filter((item,i)=>item.type==='written'?r.manual?.[i]===false:!assignmentCorrect(item,r.answers[i]));
    setReview(wrong);setReviewIndex(0);
  }
  if(!classes.length)return <div className="task-workbench">
    <div className="task-heading"><h1>Bài tập của em</h1></div>
    <JoinClass profile={profile} refresh={refresh} classes={classes}/>
  </div>;
  if(a&&review)return <div className="task-workbench"><button className="task-outline" onClick={()=>setReview(null)}><ArrowLeft size={18}/> Về kết quả</button>
    <section className="task-paper"><h2>Luyện lại câu sai</h2>{review.length?<>
      <p>Câu {reviewIndex+1} / {review.length}</p><h3>{review[reviewIndex].text}</h3>
      <RetryQuestion key={reviewIndex} question={review[reviewIndex]}/>
      <button className="task-primary" onClick={()=>reviewIndex+1<review.length?setReviewIndex(reviewIndex+1):setReview(null)}>Tiếp tục <ArrowRight size={18}/></button>
    </>:<p>Em chưa có câu trắc nghiệm sai để luyện lại.</p>}</section></div>;
  if(a&&r)return <div className="task-workbench">
    <button className="task-outline" onClick={back}><ArrowLeft size={18}/> Về hộp thư</button>
    <section className="task-paper"><div className="task-result-head"><div><p>Kết quả bài tập</p><h1>{a.title}</h1></div>
      <span className="task-stamp">{r.pending?'Chờ chấm':'Em đã cố gắng!'}</span></div>
      {!r.pending&&<h2>Điểm {fmt(r.score/r.total*10)} / 10</h2>}
      {!r.pending&&<p>Em đúng {r.score} / {r.total} câu.</p>}
      <h3>Nhận xét của giáo viên</h3><p>{r.feedback||'Giáo viên chưa gửi nhận xét.'}</p>
      <h3>Xem lại từng câu</h3>
      {a.questions.map((item,i)=>{const v=r.answers[i],written=item.type==='written';return <article className="task-review" key={item.id||i}>
        <b>Câu {i+1}. {item.text}</b><p>Em trả lời {assignmentAnswerText(item,v)}</p>
        <p>{written?(r.manual?.[i]===undefined?'Chờ giáo viên chấm':r.manual[i]?'Đúng':'Cần xem lại'):assignmentCorrect(item,v)?'Đúng':'Sai · Đáp án '+assignmentAnswerText(item,item.answer)}</p>
        {item.solution&&<p>Lời giải {item.solution}</p>}
      </article>})}
      <button className="task-primary" onClick={retry}><RotateCcw size={18}/> Luyện lại câu sai</button>
    </section></div>;
  if(a&&q)return <div className="task-workbench">
    <div className="task-toolbar"><button className="task-outline" onClick={back}><ArrowLeft size={18}/> Hộp thư</button>
      {a.notebookEnabled!==false&&<button className="task-outline" onClick={()=>setNotebook(!notebook)}><BookOpen size={18}/> Sổ tay mẹo nhớ</button>}</div>
    {notebook&&<PracticeNotebook/>}
    <section className="task-paper"><p className="task-kicker">Phiếu học tập · {a.topic}</p><h1>{a.title}</h1>
      <p>{a.instructions||'Em đọc kỹ từng câu rồi chọn hoặc viết câu trả lời.'}</p>
      <div className="task-questions" aria-label="Chuyển câu">{a.questions.map((item,i)=><button key={i} className={(i===index?'current ':'')+(answered(item,i)?'answered':'')} onClick={()=>setIndex(i)} aria-label={'Câu '+(i+1)+(draft.flags.includes(i)?' đã đánh dấu':'')}>{i+1}{draft.flags.includes(i)&&<Flag size={12}/>}</button>)}</div>
      <div className="task-question"><div className="task-toolbar"><b>Câu {index+1} / {a.questions.length}</b>
        <button className="task-outline" onClick={()=>change({...draft,flags:draft.flags.includes(index)?draft.flags.filter(i=>i!==index):[...draft.flags,index]})}><Flag size={17}/> {draft.flags.includes(index)?'Bỏ đánh dấu':'Đánh dấu xem lại'}</button></div>
        <h2>{q.text}</h2><QuestionShape question={q}/>
        <AssignmentInput key={index} question={q} value={draft.answers[index]} onChange={v=>change({...draft,answers:{...draft.answers,[index]:v}})}/>
      </div>
      <Scratch strokes={draft.strokes} onChange={strokes=>change({...draft,strokes})}/>
      <div className="task-toolbar"><button disabled={!index} className="task-outline" onClick={()=>setIndex(index-1)}>Câu trước</button>
        <button disabled={index===a.questions.length-1} className="task-outline" onClick={()=>setIndex(index+1)}>Câu sau</button>
        <button className="task-primary" onClick={()=>setConfirm(true)}><Check size={18}/> Nộp bài</button></div>
      {confirm&&<div className="task-confirm" role="alertdialog" aria-label="Xác nhận nộp bài"><b>Xác nhận nộp bài</b>
        <p>Em còn {a.questions.filter((item,i)=>!answered(item,i)).length} câu chưa làm. Em muốn nộp bài?</p>
        <div className="task-toolbar"><button className="task-outline" onClick={()=>setConfirm(false)}>Làm tiếp</button>
          <button className="task-primary" disabled={busy} onClick={submit}>Xác nhận nộp</button></div></div>}
      {error&&<p role="alert">{error}</p>}
    </section></div>;
  const submitted=list.filter(x=>result(x.id)).sort((x,y)=>new Date(result(y.id).date)-new Date(result(x.id).date));
  return <div className="task-workbench"><div className="task-heading"><p>Hộp thư học tập</p><h1>Bài tập của em</h1><p>Nhận bài, làm bài và xem lại kết quả.</p></div>
    <JoinClass profile={profile} refresh={refresh} classes={classes}/>
    <div className="task-tabs">{[['all','Tất cả'],['Cần làm','Cần làm'],['Đang làm','Đang làm'],['Đã nộp','Đã nộp']].map(([v,n])=><button key={v} className={tab===v?'current':''} onClick={()=>setTab(v)}>{n}</button>)}</div>
    {(!list.length||!list.some(x=>tab==='all'||status(x)===tab))?<section className="task-paper task-empty"><EmptyMail/><h2>Hộp thư trống</h2><p>Chưa có bài trong ngăn này. Em có thể sang Luyện tập.</p>
      <button className="task-primary" onClick={()=>navigate?.('/app/practice')}>Sang Luyện tập <ArrowRight size={18}/></button></section>:
      <div className="task-envelopes">{list.filter(x=>tab==='all'||status(x)===tab).map((x,i)=><article className="task-envelope" key={x.id}>
        <div className="task-envelope-art">{envelope(i)}<Mini index={Math.max(0,shapeNames.indexOf(x.topic))}/></div>
        <p className="task-kicker">{status(x)}</p><h2>{x.title}</h2><p>{x.questions.length} câu · Hạn {dateText(x.deadline)}</p>
        {x.reminders?.[profile.id]&&status(x)!=='Đã nộp'&&<p className="task-deadline">Giáo viên nhắc em hoàn thành bài này.</p>}
        <p className="task-deadline">{deadline(x.deadline)}</p><p>{x.instructions||'Em đọc kỹ đề trước khi làm nhé.'}</p>
        <button className="task-primary" onClick={()=>open(x)}>{result(x.id)?'Xem kết quả':status(x)==='Đang làm'?'Làm tiếp':'Mở phong thư'} <ArrowRight size={17}/></button>
      </article>)}</div>}
    <section className="task-paper"><h2>Lịch sử nộp bài</h2>{submitted.length?<>
      <div className="task-chart" aria-label="Biểu đồ điểm theo lượt nộp">{[...submitted].reverse().map(x=>{const s=result(x.id);return <div key={x.id}><span style={{height:(s.pending?0:s.score/s.total*100)+'%'}}/><small>{s.pending?'Chờ chấm':fmt(s.score/s.total*10)}</small></div>})}</div>
      <div className="task-table"><table><thead><tr><th>Ngày</th><th>Tên bài</th><th>Đúng</th><th>Điểm</th></tr></thead><tbody>
        {submitted.map(x=>{const s=result(x.id);return <tr key={x.id}><td>{dateText(s.date)}</td><td><button className="task-outline" onClick={()=>open(x)}>{x.title}</button></td><td>{s.pending?'Chờ chấm':s.score+' / '+s.total}</td><td>{s.pending?'Chờ chấm':fmt(s.score/s.total*10)}</td></tr>})}
      </tbody></table></div></>:<p>Chưa có bài đã nộp.</p>}</section>
  </div>;
}
function RetryQuestion({question}){
  const [choice,setChoice]=useState(null),[show,setShow]=useState(false);
  const correct=assignmentCorrect(question,choice);
  return <div className="task-written"><AssignmentInput question={question} value={choice} onChange={v=>{setChoice(v);setShow(false)}}/>
    <button disabled={choice===null||choice===''} onClick={()=>setShow(true)}>Kiểm tra</button>
    {show&&<p>{question.type==='written'?'Em đối chiếu với lời giải.':correct?'Em trả lời đúng.':'Em thử lại nhé.'} {(correct||question.type==='written')&&question.solution}</p>}</div>;
}
