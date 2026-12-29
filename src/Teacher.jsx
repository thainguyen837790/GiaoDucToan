import React,{useState} from 'react';
import {BookOpen,ChartNoAxesCombined,ClipboardList,GraduationCap,Presentation} from 'lucide-react';
import {TeacherClasses} from './TeacherClasses';
import {AssignmentWizard} from './AssignmentWizard';
import {TeacherResults,TeacherTools} from './TeacherReports';
import {PracticeReport} from './PracticeReport';
import {classAssignments,dueSoon,mistakes,resultFor,labelScore} from './teacherUtils';
import './teacher.css';
export const teacherTabs=[['overview','Tổng quan',ChartNoAxesCombined],['classes','Lớp học',GraduationCap],['create','Tạo bài tập',ClipboardList],['results','Kết quả',BookOpen],['tools','Công cụ dạy học',Presentation]];
function Overview({data,classId,setTab,create}){
  const group=data.classes.find(c=>c.id===classId),assignments=classAssignments(data,classId);
  const members=group?.students||data.profiles.filter(p=>p.role==='student').map(p=>p.id);
  const rows=assignments.flatMap(a=>a.students.filter(s=>members.includes(s)).map(s=>({a,s,r:resultFor(data,a.id,s)})));
  const submitted=rows.filter(x=>x.r),pending=submitted.filter(x=>x.r.pending),missing=rows.filter(x=>!x.r),soon=missing.filter(x=>dueSoon(x.a.deadline));
  const buckets=[0,0,0,0,0];submitted.filter(x=>!x.r.pending).forEach(x=>buckets[Math.min(4,Math.floor(x.r.score/x.r.total*5))]++);
  const wrong=mistakes({...data,results:submitted.map(x=>x.r)},assignments);
  const topics={};wrong.forEach(x=>topics[x.topic]=(topics[x.topic]||0)+x.count);
  const max=Math.max(1,...buckets);
  return <div className="desk-stack">
    {!rows.length&&<section className="desk-paper"><h2>Bắt đầu sổ chủ nhiệm</h2>
      <ol><li>Thêm lớp và học sinh.</li><li>Tạo bài từ ngân hàng hoặc soạn câu hỏi.</li><li>Giao bài và đặt hạn nộp.</li></ol>
      <div className="desk-row"><button onClick={()=>setTab('classes')}>Lớp học</button><button className="desk-primary" onClick={create}>Tạo bài</button></div></section>}
    <section className="desk-paper"><h2>Việc cần xử lý</h2>
      <div className="desk-metrics">{[['Bài chờ chấm',pending.length],['Sắp hết hạn',soon.length],['Chưa nộp',missing.length]].map(([n,v])=><button key={n} onClick={()=>setTab('results')}><strong>{v}</strong><span>{n}</span></button>)}</div>
      {pending.map(({a,s})=><p key={a.id+s}>{a.title} · {data.profiles.find(p=>p.id===s)?.name} · Chờ chấm</p>)}
      {soon.slice(0,5).map(({a,s})=><p key={'due'+a.id+s}>{a.title} · {data.profiles.find(p=>p.id===s)?.name} · Sắp hết hạn</p>)}
      {missing.filter(x=>!dueSoon(x.a.deadline)).slice(0,5).map(({a,s})=><p key={'missing'+a.id+s}>{a.title} · {data.profiles.find(p=>p.id===s)?.name} · Chưa nộp</p>)}
    </section>
    <div className="desk-charts">
      <section className="desk-paper"><h3>Tiến độ nộp bài</h3><p>{submitted.length} / {rows.length} lượt đã nộp</p>
        <div className="desk-track"><span style={{width:(rows.length?submitted.length/rows.length*100:0)+'%'}}/></div></section>
      <section className="desk-paper"><h3>Phân bố điểm</h3><div className="desk-bars">{buckets.map((v,i)=><div key={i}><span style={{height:v/max*100+'%'}}/><small>{i*2}–{i===4?10:i*2+1}đ</small></div>)}</div>
        {!submitted.length&&<p>Chưa có điểm.</p>}</section>
      <section className="desk-paper"><h3>Chủ đề hay sai</h3>{Object.keys(topics).length?Object.entries(topics).sort((a,b)=>b[1]-a[1]).map(([t,n])=><p key={t}>{t} · {n} câu sai</p>):<p>Chưa có dữ liệu.</p>}</section>
    </div>
  </div>;
}
export function Teacher({data,refresh,profile,navigate,tab='overview',setTab}){
  const [classId,setClassId]=useState(data.classes.find(c=>c.teacher===profile.id)?.id||''),[edit,setEdit]=useState(null),[wizardKey,setWizardKey]=useState(0);
  data={...data,classes:data.classes.filter(c=>c.teacher===profile.id)};
  function create(a=null,duplicate=false){
    setEdit(a?duplicate?{...a,id:undefined,title:a.title+' (bản sao)'}:a:null);
    setWizardKey(k=>k+1);setTab('create');
  }
  return <div className="teacher-desk">
    <div className="desk-heading"><div><p>Sổ chủ nhiệm</p><h1>Góc giáo viên</h1></div>
      <div className="desk-row"><label>Chọn lớp<select value={classId} onChange={e=>setClassId(e.target.value)}><option value="">Tất cả lớp</option>{data.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <button className="desk-primary" onClick={()=>create()}>Tạo bài</button></div></div>
    <div className="desk-layout">
      <div className="desk-content">
        {tab==='overview'&&<Overview data={data} classId={classId} setTab={setTab} create={()=>create()}/>}
        {tab==='classes'&&<TeacherClasses data={data} refresh={refresh} classId={classId} setClassId={setClassId} profile={profile}/>}
        {tab==='create'&&<AssignmentWizard key={wizardKey} data={data} refresh={refresh} profile={profile} classId={classId} setTab={setTab} editAssignment={edit}/>}
        {tab==='results'&&<TeacherResults data={data} refresh={refresh} classId={classId} create={create}/>}
        {tab==='tools'&&<><TeacherTools data={data} classId={classId} navigate={navigate}/><PracticeReport data={data}/></>}
      </div></div>
  </div>;
}
