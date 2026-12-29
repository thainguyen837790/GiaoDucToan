import React,{useState} from 'react';
import {client} from './shared';
import {assignmentCorrect,assignmentAnswerText} from '../shared/assignmentAnswer';
export function SubmissionReview({assignment,submission,name,refresh}){
  const [manual,setManual]=useState(submission.manual||{}),[feedback,setFeedback]=useState(submission.feedback||''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  async function save(){
    setBusy(true);setMessage('');
    try{await client.patch('/results/'+submission.id,{manual,feedback});await refresh();setMessage('Đã lưu điểm và nhận xét.')}
    catch(e){setMessage(e.response?.data?.error||'Không thể lưu.')}finally{setBusy(false)}
  }
  return <div className="stack"><h3>Bài làm · {name}</h3>
    {assignment.questions.map((q,i)=>{const a=submission.answers[i];return <div className="item stack" key={i}>
      <b>{q.text}</b><p>{assignmentAnswerText(q,a)}</p>
      {q.type==='written'&&a?<div className="row">
        {[true,false].map(v=><button key={String(v)} type="button" className={'btn '+(manual[i]===v?'primary':'')} onClick={()=>setManual({...manual,[i]:v})}>{v?'Đúng':'Chưa đạt'}</button>)}
      </div>:q.type!=='written'&&<span>{assignmentCorrect(q,a)?'Đúng':'Đáp án: '+assignmentAnswerText(q,q.answer)}</span>}
    </div>})}
    <div className="desk-pills">{['Em làm bài tốt.','Em cần ôn lại công thức và thử thêm bài tương tự.','Em hãy trình bày rõ từng bước nhé.'].map(t=><button key={t} onClick={()=>setFeedback(t)}>{t}</button>)}</div>
    <label className="field">Nhận xét cho học sinh<textarea value={feedback} onChange={e=>setFeedback(e.target.value)} maxLength={1000}/></label>
    <button className="btn primary" disabled={busy} onClick={save}>Lưu chấm bài</button>{message&&<p role="status">{message}</p>}
  </div>;
}
