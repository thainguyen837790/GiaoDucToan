import React,{useState} from 'react';
import {Pencil,Trash2,Upload,Users,FileText} from 'lucide-react';
import {api,client} from './shared';
import {readNames,downloadWorkbook} from './excel';
import {labelScore} from './teacherUtils';
import {assignmentCorrect} from '../shared/assignmentAnswer';
export function TeacherClasses({data,refresh,classId,setClassId,profile}){
  const [className,setClassName]=useState(''),[editingClass,setEditingClass]=useState(''),[studentName,setStudentName]=useState(''),[studentId,setStudentId]=useState(''),[notes,setNotes]=useState(''),[message,setMessage]=useState(''),[selected,setSelected]=useState(''),[busy,setBusy]=useState(false);
  const group=data.classes.find(c=>c.id===classId),student=data.profiles.find(p=>p.id===selected);
  const name=id=>data.profiles.find(p=>p.id===id)?.name||'Học sinh';
  async function run(fn){setBusy(true);setMessage('');try{await fn();await refresh()}catch(e){setMessage(e.response?.data?.error||e.message)}finally{setBusy(false)}}
  function saveClass(e){e.preventDefault();void run(async()=>{
    if(editingClass)await client.patch('/classes/'+editingClass,{name:className});
    else {const c=await api('classes',{name:className,teacher:profile?.id});setClassId(c.id)}
    setClassName('');setEditingClass('');
  })}
  function editStudent(id){setStudentId(id);setStudentName(name(id));setNotes(data.students?.find(s=>s.userId===id)?.notes||'')}
  function saveStudent(e){e.preventDefault();void run(async()=>{
    await api('students',{id:studentId||undefined,name:studentName,notes,classId:studentId?undefined:classId});
    setStudentId('');setStudentName('');setNotes('');
  })}
  async function importFile(e){
    const f=e.target.files?.[0];if(!f||!group)return;
    await run(async()=>{
      let names=await readNames(f);if(['họ tên','họ và tên','tên','name'].includes(names[0]?.toLowerCase()))names=names.slice(1);
      for(const n of [...new Set(names)]){
        const existing=data.profiles.find(p=>p.role==='student'&&p.name===n);
        if(existing)await api('members',{classId,student:existing.id});
        else await api('students',{name:n,classId});
      }
      setMessage('Đã nhập '+names.length+' dòng.');
    });e.target.value='';
  }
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
      <div className="desk-pills">{data.classes.map(c=><button key={c.id} className={classId===c.id?'current':''} onClick={()=>{setClassId(c.id);setSelected('')}}>{c.name}</button>)}</div>
      {group&&<div className="desk-row"><button onClick={()=>{setEditingClass(group.id);setClassName(group.name)}}><Pencil size={17}/> Sửa lớp</button>
        <button onClick={()=>{if(confirm('Xóa lớp '+group.name+'? Bài đã giao vẫn được giữ.'))void run(async()=>{await client.delete('/classes/'+group.id);setClassId('')})}}><Trash2 size={17}/> Xóa lớp</button></div>}
    </section>
    {group&&<section className="desk-paper"><h2>Học sinh · {group.name}</h2>
      <form className="desk-row" onSubmit={saveStudent}><label>Họ tên<input required value={studentName} onChange={e=>setStudentName(e.target.value)}/></label>
        <button className="desk-primary" disabled={busy}>{studentId?'Lưu học sinh':'Thêm học sinh'}</button>
        {studentId&&<button type="button" onClick={()=>{setStudentId('');setStudentName('');setNotes('')}}>Hủy</button>}</form>
      {studentId&&<label>Ghi chú học tập<textarea value={notes} onChange={e=>setNotes(e.target.value)}/></label>}
      <div className="desk-row"><label className="desk-file"><Upload size={17}/> Nhập Excel<input type="file" accept=".xlsx,.csv" onChange={importFile}/></label>
        <button onClick={()=>downloadWorkbook([['Họ tên'],...group.students.map(id=>[name(id)])],group.name)}>Tải danh sách Excel</button></div>
      <p>Nhập họ tên ở cột A của trang tính đầu tiên.</p>
      <div className="desk-table"><table><thead><tr><th>Học sinh</th><th>Thao tác</th></tr></thead><tbody>{group.students.map(id=><tr key={id}>
        <td><button onClick={()=>setSelected(id)}><FileText size={16}/> {name(id)}</button></td><td><div className="desk-row">
          <button onClick={()=>editStudent(id)}>Sửa</button>
          <button onClick={()=>{if(confirm('Gỡ '+name(id)+' khỏi lớp?'))void run(()=>client.delete('/members',{data:{classId,student:id}}))}}>Gỡ khỏi lớp</button>
          <button onClick={()=>{if(confirm('Xóa hồ sơ '+name(id)+'?'))void run(()=>client.delete('/students/'+id))}}>Xóa hồ sơ</button>
        </div></td></tr>)}</tbody></table></div>
      {!group.students.length&&<p>Lớp chưa có học sinh.</p>}
      <label>Thêm hồ sơ đã có<select value="" onChange={e=>{if(e.target.value)void run(()=>api('members',{classId,student:e.target.value}))}}><option value="">Chọn học sinh</option>
        {data.profiles.filter(p=>p.role==='student'&&!group.students.includes(p.id)).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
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
