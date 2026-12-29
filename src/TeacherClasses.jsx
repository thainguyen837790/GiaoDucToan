import React,{useState} from 'react';
import {Pencil,Trash2,FileText,Copy} from 'lucide-react';
import {api,client} from './shared';
import {downloadWorkbook} from './excel';
import {labelScore} from './teacherUtils';
import {assignmentCorrect} from '../shared/assignmentAnswer';
export function TeacherClasses({data,refresh,classId,setClassId,profile}){
  const [className,setClassName]=useState(''),[editingClass,setEditingClass]=useState(''),[studentName,setStudentName]=useState(''),[studentId,setStudentId]=useState(''),[notes,setNotes]=useState(''),[message,setMessage]=useState(''),[selected,setSelected]=useState(''),[busy,setBusy]=useState(false);
  const group=data.classes.find(c=>c.id===classId),student=data.profiles.find(p=>p.id===selected);
  const name=id=>data.profiles.find(p=>p.id===id)?.name||'Học sinh';
  async function copyCode(){
    try{await navigator.clipboard.writeText(group.code);setMessage('Đã sao chép mã lớp.')}
    catch{setMessage('Mã lớp của bạn là '+group.code)}
  }
  async function run(fn){setBusy(true);setMessage('');try{await fn();await refresh()}catch(e){setMessage(e.response?.data?.error||e.message)}finally{setBusy(false)}}
  function saveClass(e){e.preventDefault();void run(async()=>{
    if(editingClass)await client.patch('/classes/'+editingClass,{name:className});
    else {const c=await api('classes',{name:className,teacher:profile?.id});setClassId(c.id)}
    setClassName('');setEditingClass('');
  })}
  function editStudent(id){setStudentId(id);setStudentName(name(id));setNotes(data.students?.find(s=>s.userId===id)?.notes||'')}
  function saveStudent(e){e.preventDefault();void run(async()=>{
    await api('students',{id:studentId,name:studentName,notes});
    setStudentId('');setStudentName('');setNotes('');
  })}
  const history=student?data.results.filter(r=>r.student===student.id).sort((a,b)=>new Date(a.date)-new Date(b.date)):[];
  const weak={};
  history.forEach(r=>{const a=data.assignments.find(a=>a.id===r.assignment);a?.questions.forEach((q,i)=>{
    if(q.type!=='written'&&!assignmentCorrect(q,r.answers[i]))weak[a.topic]=(weak[a.topic]||0)+1;
  })});
  return <div className="desk-stack">
    <section className="desk-paper"><h2>Lớp học</h2>
      <form className="desk-row" onSubmit={saveClass}><label>Tên lớp<input required value={className} onChange={e=>setClassName(e.target.value)}/></label>
        <button className="desk-primary" disabled={busy}>{editingClass?'Lưu lớp':'Thêm lớp'}</button>
        {editingClass&&<button type="button" onClick={()=>{setEditingClass('');setClassName('')}}>Hủy</button>}</form>
      {!editingClass&&<p>Mã lớp sẽ được tạo tự động khi thêm lớp. Chia sẻ mã với học sinh để tham gia.</p>}
      <div className="desk-pills">{data.classes.map(c=><button key={c.id} className={classId===c.id?'current':''} onClick={()=>{setClassId(c.id);setSelected('');setStudentId('');setMessage('')}}>{c.name}</button>)}</div>
      {group&&<div className="desk-row"><strong>Mã lớp · {group.code}</strong><button onClick={copyCode}><Copy size={17}/> Sao chép mã</button>
        <button onClick={()=>{setEditingClass(group.id);setClassName(group.name)}}><Pencil size={17}/> Sửa lớp</button>
        <button onClick={()=>{if(confirm('Xóa lớp '+group.name+'? Bài đã giao vẫn được giữ.'))void run(async()=>{await client.delete('/classes/'+group.id);setClassId('')})}}><Trash2 size={17}/> Xóa lớp</button></div>}
    </section>
    {group&&<section className="desk-paper"><h2>Học sinh · {group.name}</h2>
      <p>{group.students.length} học sinh đã tham gia lớp.</p>
      {studentId&&<form className="desk-stack" onSubmit={saveStudent}>
        <label>Họ tên<input required value={studentName} onChange={e=>setStudentName(e.target.value)}/></label>
        <label>Ghi chú học tập<textarea value={notes} onChange={e=>setNotes(e.target.value)}/></label>
        <div className="desk-row"><button className="desk-primary" disabled={busy}>Lưu thay đổi</button>
          <button type="button" onClick={()=>{setStudentId('');setStudentName('');setNotes('')}}>Hủy</button></div>
      </form>}
      {group.students.length>0&&<div className="desk-row">
        <button onClick={()=>downloadWorkbook([['Họ tên'],...group.students.map(id=>[name(id)])],group.name)}>Tải danh sách Excel</button></div>
      }
      {group.students.length>0&&
      <div className="desk-table"><table><thead><tr><th>Học sinh</th><th>Thao tác</th></tr></thead><tbody>{group.students.map(id=><tr key={id}>
        <td><button onClick={()=>setSelected(id)}><FileText size={16}/> {name(id)}</button></td><td><div className="desk-row">
          <button onClick={()=>editStudent(id)}>Sửa</button>
          <button onClick={()=>{if(confirm('Gỡ '+name(id)+' khỏi lớp?'))void run(()=>client.delete('/members',{data:{classId,student:id}}))}}>Gỡ khỏi lớp</button>
        </div></td></tr>)}</tbody></table></div>
      }
      {!group.students.length&&<p>Chưa có học sinh tham gia. Hãy chia sẻ mã lớp để học sinh tham gia.</p>}
    </section>}
    {student&&<section className="desk-paper"><h2>Hồ sơ · {student.name}</h2>
      <p>Điểm gần đây {history.length?labelScore(history.at(-1)):'Chưa có kết quả'}</p>
      <div className="desk-bars">{history.map(r=><div key={r.id} title={labelScore(r)}><span style={{height:(r.pending?0:r.score/r.total*100)+'%'}}/></div>)}</div>
      <p>Phần cần ôn {Object.entries(weak).sort((a,b)=>b[1]-a[1]).map(([t,n])=>t+' ('+n+')').join(' · ')||'Chưa có dữ liệu'}</p>
      <button onClick={()=>editStudent(student.id)}>Sửa ghi chú và hồ sơ</button>
    </section>}
    {message&&<p role="status">{message}</p>}
  </div>;
}
