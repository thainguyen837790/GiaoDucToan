import React,{useState} from 'react';
import {api,client} from './shared';
import {practiceBank,shapeNames,levels} from '../shared/practiceBank';
import {Mini} from './Lab';
import {DrawingEditor,DrawingView} from './TeacherDrawing';
import {assignmentAnswerText} from '../shared/assignmentAnswer';
function blank(type='choice'){return {type,text:'',options:type==='boolean'?['Đúng','Sai']:['','',''],answer:type==='number'?'':0,solution:''}}
function fromBank(q){
  if(q.type==='shape')return {...blank(),text:q.prompt,options:q.options.map(i=>shapeNames[i]),answer:q.options.indexOf(q.answer),solution:q.explanation,shape:q.visual};
  if(q.type==='match')return {type:'match',text:q.prompt,options:q.options.map(i=>shapeNames[i]),answer:q.options.map(i=>shapeNames[i]),solution:q.explanation,shape:q.visual};
  return {type:q.type,text:q.prompt,options:q.options||[],answer:q.answer,solution:q.explanation,shape:q.visual};
}
const types=[['choice','Trắc nghiệm'],['number','Điền số'],['boolean','Đúng / sai'],['match','Ghép cặp'],['written','Tự luận']];
export function AssignmentWizard({data,refresh,profile,classId,setTab,editAssignment}){
  const key='geomath.teacher.draft.'+profile.id;
  function initial(){
    if(editAssignment)return {...editAssignment,questions:editAssignment.questions.map(q=>({...q,type:q.type||'choice'})),recipients:editAssignment.students};
    try{const s=localStorage.getItem(key);if(s)return JSON.parse(s)}catch{}
    return {title:'',topic:'Hình học phẳng',grade:'4',level:'Nhận biết',deadline:'',instructions:'',notebookEnabled:true,questions:[],recipients:data.classes.find(c=>c.id===classId)?.students||[]};
  }
  const [form,setForm]=useState(initial),[step,setStep]=useState(0),[filterGrade,setFilterGrade]=useState('all'),[filterShape,setFilterShape]=useState('all'),[filterLevel,setFilterLevel]=useState('all'),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  function change(patch){setForm(old=>({...old,...patch}))}
  function update(i,patch){change({questions:form.questions.map((q,j)=>i===j?{...q,...patch}:q)})}
  function add(q){change({questions:[...form.questions,q]})}
  function saveDraft(){try{localStorage.setItem(key,JSON.stringify(form));setMessage('Đã lưu nháp trên thiết bị.')}catch{setMessage('Không lưu được nháp.')}}
  async function publish(){
    if(!form.title.trim()||!form.deadline||!form.questions.length||!form.recipients.length){setMessage('Cần tên bài, hạn nộp, câu hỏi và học sinh.');return}
    setBusy(true);setMessage('');
    try{
      const payload={...form,students:form.recipients,teacher:profile.id};
      if(editAssignment?.id)await client.put('/assignments/'+editAssignment.id,payload);else await api('assignments',payload);
      localStorage.removeItem(key);await refresh();setTab('results');
    }catch(e){setMessage(e.response?.data?.error||e.message)}finally{setBusy(false)}
  }
  const bank=practiceBank.filter(q=>(filterGrade==='all'||q.grade===filterGrade)&&(filterShape==='all'||q.station===Number(filterShape))&&(filterLevel==='all'||q.level===filterLevel));
  return <div className="desk-stack">
    <section className="desk-paper"><h2>{editAssignment?.id?'Chỉnh sửa bài tập':'Tạo bài tập'}</h2>
      <div className="desk-pills">{['Thông tin','Chọn câu hỏi','Xem trước','Giao bài'].map((n,i)=><button key={n} className={step===i?'current':''} onClick={()=>{setStep(i);setMessage('')}}>{i+1}. {n}</button>)}</div>
    </section>
    {step===0&&<section className="desk-paper desk-form"><h3>Thông tin bài</h3>
      <label>Tên bài<input value={form.title} onChange={e=>change({title:e.target.value})}/></label>
      <label>Chủ đề<input value={form.topic} onChange={e=>change({topic:e.target.value})}/></label>
      <div className="desk-row"><label>Lớp<select value={form.grade} onChange={e=>change({grade:e.target.value})}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label>
        <label>Mức độ<select value={form.level} onChange={e=>change({level:e.target.value})}>{levels.map(l=><option key={l}>{l}</option>)}</select></label>
        <label>Hạn nộp<input type="date" value={form.deadline} onChange={e=>change({deadline:e.target.value})}/></label></div>
      <label>Lời dặn<textarea value={form.instructions} onChange={e=>change({instructions:e.target.value})}/></label>
      <label className="desk-check"><input type="checkbox" checked={form.notebookEnabled} onChange={e=>change({notebookEnabled:e.target.checked})}/> Cho mở sổ tay công thức</label>
    </section>}
    {step===1&&<>
      <section className="desk-paper"><h3>Ngân hàng câu hỏi</h3>
        <div className="desk-row"><label>Lớp<select value={filterGrade} onChange={e=>setFilterGrade(e.target.value)}><option value="all">Tất cả</option>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label>
          <label>Hình<select value={filterShape} onChange={e=>setFilterShape(e.target.value)}><option value="all">Tất cả</option>{shapeNames.map((n,i)=><option key={n} value={i}>{n}</option>)}</select></label>
          <label>Mức độ<select value={filterLevel} onChange={e=>setFilterLevel(e.target.value)}><option value="all">Tất cả</option>{levels.map(l=><option key={l}>{l}</option>)}</select></label></div>
        <div className="desk-bank">{bank.map(q=><div key={q.id}><span>{q.prompt}</span><button onClick={()=>add(fromBank(q))}>Thêm</button></div>)}</div>
      </section>
      <section className="desk-paper"><h3>Câu trong bài · {form.questions.length}</h3>
        {form.questions.map((q,i)=><div key={i} className="desk-editor desk-form">
          <div className="desk-row"><b>Câu {i+1}</b><button onClick={()=>change({questions:form.questions.filter((_,j)=>i!==j)})}>Bỏ câu</button></div>
          <label>Dạng câu<select value={q.type} onChange={e=>update(i,blank(e.target.value))}>{types.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
          <label>Nội dung<textarea value={q.text} onChange={e=>update(i,{text:e.target.value})}/></label>
          <label>Hình minh họa<select value={q.shape??''} onChange={e=>update(i,{shape:e.target.value===''?undefined:Number(e.target.value)})}><option value="">Không có</option>{shapeNames.map((n,j)=><option key={n} value={j}>{n}</option>)}</select></label>
          {Number.isInteger(q.shape)&&<div className="desk-mini"><Mini index={q.shape}/></div>}
          <details><summary>Chèn hình tự vẽ</summary><DrawingEditor drawing={q.drawing||[]} onChange={drawing=>update(i,{drawing})}/></details>
          {q.type==='number'&&<label>Đáp án số<input inputMode="decimal" value={q.answer??''} onChange={e=>update(i,{answer:e.target.value.replace(',','.')})}/></label>}
          {q.type==='boolean'&&<label>Đáp án<select value={q.answer} onChange={e=>update(i,{answer:Number(e.target.value)})}><option value="0">Đúng</option><option value="1">Sai</option></select></label>}
          {q.type==='choice'&&<>{q.options.map((o,j)=><label>Phương án {j+1}<input value={o} onChange={e=>update(i,{options:q.options.map((v,k)=>k===j?e.target.value:v)})}/></label>)}
            <label>Đáp án đúng<select value={q.answer} onChange={e=>update(i,{answer:Number(e.target.value)})}>{q.options.map((_,j)=><option key={j} value={j}>{j+1}</option>)}</select></label></>}
          {q.type==='match'&&<>{(Array.isArray(q.answer)?q.answer:['','']).map((v,j)=><div className="desk-row">
            <label>Vế trái {j+1}<input value={q.options[j]||''} onChange={e=>update(i,{options:q.options.map((x,k)=>k===j?e.target.value:x)})}/></label>
            <label>Vế phải<input value={v} onChange={e=>update(i,{answer:q.answer.map((x,k)=>k===j?e.target.value:x)})}/></label></div>)}
            <button onClick={()=>update(i,{options:[...q.options,''],answer:[...q.answer,'']})}>Thêm cặp</button></>}
          <label>Lời giải<input value={q.solution||''} onChange={e=>update(i,{solution:e.target.value})}/></label>
        </div>)}
        <div className="desk-pills">{types.map(([v,n])=><button key={v} onClick={()=>add(v==='match'?{type:v,text:'',options:['',''],answer:['',''],solution:''}:blank(v))}>Thêm {n}</button>)}</div>
      </section>
    </>}
    {step===2&&<section className="desk-paper"><h3>Xem trước như học sinh</h3><h2>{form.title||'Bài chưa đặt tên'}</h2><p>{form.instructions}</p>
      {form.questions.map((q,i)=><div className="desk-editor"><b>Câu {i+1}. {q.text}</b>
        {Number.isInteger(q.shape)&&<div className="desk-mini"><Mini index={q.shape}/></div>}
        <DrawingView drawing={q.drawing}/>
        {['choice','boolean','match'].includes(q.type)?q.options.map(o=><p>{o}</p>):<p>Ô trả lời</p>}</div>)}
    </section>}
    {step===3&&<section className="desk-paper"><h3>Giao cho học sinh</h3>
      <div className="desk-pills">{data.classes.map(c=><button onClick={()=>change({recipients:[...new Set([...form.recipients,...c.students])]})}>{c.name}</button>)}</div>
      <div className="desk-row">{data.profiles.filter(p=>p.role==='student').map(p=><label className="desk-check"><input type="checkbox" checked={form.recipients.includes(p.id)} onChange={e=>change({recipients:e.target.checked?[...form.recipients,p.id]:form.recipients.filter(id=>id!==p.id)})}/> {p.name}</label>)}</div>
      <p>Chọn từng em để giao cho nhóm hoặc cá nhân.</p><button className="desk-primary" disabled={busy} onClick={publish}>Xác nhận giao bài</button>
    </section>}
    <div className="desk-row"><button onClick={saveDraft}>Lưu nháp</button>{step>0&&<button onClick={()=>setStep(step-1)}>Bước trước</button>}
      {step<3&&<button className="desk-primary" onClick={()=>setStep(step+1)}>Bước tiếp</button>}</div>
    {message&&<p role="status">{message}</p>}
  </div>;
}
