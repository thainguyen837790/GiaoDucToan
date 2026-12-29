import React,{useState} from 'react';
import {SubmissionReview} from './SubmissionReview';
import {client} from './shared';
import {classAssignments,labelDate,labelScore,mistakes,progressFor,resultFor} from './teacherUtils';
import {downloadWorkbook} from './excel';
import {assignmentAnswerText} from '../shared/assignmentAnswer';
import {DrawingView} from './TeacherDrawing';
export function TeacherResults({data,refresh,classId,create}){
  const list=classAssignments(data,classId);
  const [selected,setSelected]=useState(''),[student,setStudent]=useState(''),[filter,setFilter]=useState('all'),[sort,setSort]=useState('name'),[message,setMessage]=useState(''),[date,setDate]=useState('');
  const a=list.find(x=>x.id===selected)||list[0],group=data.classes.find(c=>c.id===classId);
  const name=id=>data.profiles.find(p=>p.id===id)?.name||'Học sinh';
  const rows=(a?.students||[]).filter(s=>!group||group.students.includes(s)).map(s=>{
    const r=resultFor(data,a.id,s);return {s,r,status:r?(r.pending?'Chờ chấm':'Đã nộp'):progressFor(data,a.id,s)?'Đang làm':'Chưa nộp'};
  }).filter(x=>filter==='all'||x.status===filter).sort((x,y)=>sort==='score'?(y.r?.score??-1)-(x.r?.score??-1):sort==='date'?new Date(y.r?.date||0)-new Date(x.r?.date||0):name(x.s).localeCompare(name(y.s),'vi'));
  async function action(payload){setMessage('');try{await client.patch('/assignments/'+a.id,payload);await refresh();setMessage('Đã cập nhật.');setStudent('')}catch(e){setMessage(e.response?.data?.error||e.message)}}
  async function remove(){if(!confirm('Xóa bài và toàn bộ kết quả của bài?'))return;try{await client.delete('/assignments/'+a.id);await refresh();setSelected('');setStudent('')}catch(e){setMessage(e.response?.data?.error||e.message)}}
  const chosen=student&&a?resultFor(data,a.id,student):null,wrong=mistakes(data,list);
  return <div className="desk-stack"><section className="desk-paper desk-form"><h2>Kết quả</h2>
    {list.length?<><label>Bài tập<select value={a?.id||''} onChange={e=>{setSelected(e.target.value);setStudent('')}}>{list.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
      <div className="desk-row"><label>Trạng thái<select value={filter} onChange={e=>setFilter(e.target.value)}>{['all','Chờ chấm','Đã nộp','Đang làm','Chưa nộp'].map(s=><option key={s} value={s}>{s==='all'?'Tất cả':s}</option>)}</select></label>
        <label>Sắp xếp<select value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Tên</option><option value="score">Điểm</option><option value="date">Giờ nộp</option></select></label></div>
      <div className="desk-table"><table><thead><tr><th>Học sinh</th><th>Trạng thái</th><th>Điểm</th><th>Giờ nộp</th><th>Thao tác</th></tr></thead>
        <tbody>{rows.map(({s,r,status})=><tr key={s}><td>{name(s)}</td><td>{status}</td><td>{r?labelScore(r):'—'}</td><td>{r?new Date(r.date).toLocaleString('vi-VN'):'—'}</td><td><div className="desk-row">
          {r?<><button onClick={()=>setStudent(s)}>Xem / chấm</button><button onClick={()=>{if(confirm('Cho '+name(s)+' làm lại? Bài cũ sẽ được lưu vào lịch sử hệ thống.'))void action({action:'retry',student:s})}}>Cho làm lại</button></>:
            <button onClick={()=>void action({action:'remind',student:s})}>Nhắc nộp</button>}</div></td></tr>)}</tbody></table></div>
      <div className="desk-row"><label>Hạn mới<input type="date" value={date||a.deadline} onChange={e=>setDate(e.target.value)}/></label>
        <button onClick={()=>{if(date)void action({action:'deadline',deadline:date})}}>Gia hạn</button>
        <button onClick={()=>create(a)}>Sửa bài</button><button onClick={()=>create(a,true)}>Nhân bản</button><button onClick={remove}>Xóa bài</button></div>
    </>:<p>Chưa có bài được giao.</p>}
    {message&&<p role="status">{message}</p>}
  </section>
  {chosen&&<section className="desk-paper"><SubmissionReview key={chosen.id} assignment={a} submission={chosen} name={name(student)} refresh={refresh}/></section>}
  <section className="desk-paper"><h3>Câu nhiều em sai</h3>{wrong.length?wrong.slice(0,10).map(w=><p key={w.text}>{w.text} · {w.count} lượt sai</p>):<p>Chưa có dữ liệu.</p>}
    {wrong.length>0&&<button onClick={()=>create(list.find(a=>a.topic===wrong[0].topic),true)}>Nhân bản bài để ôn</button>}</section>
  </div>;
}
export function TeacherTools({data,classId,navigate}){
  const list=classAssignments(data,classId),[selected,setSelected]=useState(''),[answers,setAnswers]=useState(true);
  const a=list.find(x=>x.id===selected)||list[0],group=data.classes.find(c=>c.id===classId);
  function exportScores(){
    const rows=[['Học sinh','Bài tập','Trạng thái','Điểm']];
    for(const x of list)for(const id of x.students.filter(id=>!group||group.students.includes(id))){
      const r=resultFor(data,x.id,id);rows.push([data.profiles.find(p=>p.id===id)?.name||'',x.title,r?(r.pending?'Chờ chấm':'Đã nộp'):'Chưa nộp',r?labelScore(r):'']);
    }
    downloadWorkbook(rows,'Bang-diem');
  }
  return <div className="desk-stack"><section className="desk-paper desk-form"><h2>Công cụ dạy học</h2>
    <div className="desk-row"><button onClick={()=>navigate('/app/lab?projection=1')}>Chế độ trình chiếu</button><button onClick={exportScores}>Xuất bảng điểm Excel</button></div>
    {list.length>0&&<><label>Bài để in<select value={a.id} onChange={e=>setSelected(e.target.value)}>{list.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
      <label className="desk-check"><input type="checkbox" checked={answers} onChange={e=>setAnswers(e.target.checked)}/> In kèm đáp án</label>
      <button className="desk-primary" onClick={()=>{document.body.classList.add('printing-assignment');try{window.print()}finally{document.body.classList.remove('printing-assignment')}}}>In phiếu bài tập</button></>}
    {a&&<div className="practice-print-sheet assignment-print"><h1>{a.title}</h1><p>Họ tên ____________________</p>
      <ol>{a.questions.map((q,i)=><li key={i}><p>{q.text}</p><DrawingView drawing={q.drawing}/>{q.options?.map((o,j)=><span key={j}>{String.fromCharCode(65+j)}. {o}　</span>)}<p>Trả lời ____________________</p></li>)}</ol>
      {answers&&<><h2>Đáp án</h2><ol>{a.questions.map((q,i)=><li key={i}>{q.type==='written'?(q.solution||'Giáo viên chấm'):assignmentAnswerText(q,q.answer)}</li>)}</ol></>}</div>}
  </section></div>;
}
