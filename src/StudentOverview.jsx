import React,{useEffect,useState} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {ArrowRight,ClipboardList,ChartNoAxesCombined,MessageSquareText,CalendarDays,FileText,BookCheck,PenLine,Medal,Target,Lock,NotebookPen} from 'lucide-react';
import {shapes,format} from './geometry';
import {VillageBanner} from './VillageBanner';
import {VillageObjectArt,objectNames} from './VillageObjects';
import {api} from './shared';

const colors=['#2F5BD3','#D48331','#2E9E78','#8B65AF','#D45D53','#3985A0','#BA8A25'];
export function GeometryMark(){
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M5 32L18 7l14 25H5Z" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round"/><circle cx="27" cy="15" r="8" stroke="currentColor" strokeWidth="2.5"/><path d="M12 27h13" stroke="currentColor" strokeWidth="2"/></svg>;
}
function Count({value,decimal=false}){
  const reduced=useReducedMotion(),[shown,setShown]=useState(value);
  useEffect(()=>{
    if(reduced){setShown(value);return}
    let frame,start;
    const tick=t=>{if(start===undefined)start=t;const p=Math.min((t-start)/360,1);
      setShown(value*(1-Math.pow(1-p,3)));if(p<1)frame=requestAnimationFrame(tick)};
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[value,reduced]);
  return <>{decimal?format(shown):Math.round(shown).toLocaleString('vi-VN')}</>;
}
function Section({title,action,onAction,children}){
  return <section className="overview-section"><div className="overview-heading"><h2>{title}</h2>
    {action&&<button className="text-action" onClick={onAction}>{action}<ArrowRight size={16}/></button>}</div>{children}</section>;
}
function due(date){
  if(!date)return 'Chưa đặt hạn';
  const d=new Date(date+'T12:00:00');return Number.isNaN(d.getTime())?'Chưa đặt hạn':d.toLocaleDateString('vi-VN');
}
function Empty({icon:Icon=ClipboardList,title,children}){
  return <div className="overview-empty"><span className="empty-icon"><Icon size={25}/></span><div><strong>{title}</strong><p>{children}</p></div></div>;
}
function Stamp({icon:Icon,title,earned}){
  return <div className={'paper-stamp '+(earned?'earned':'locked')}>
    <div className="stamp-seal"><Icon size={27}/>{!earned&&<Lock className="stamp-lock" size={13}/>}</div>
    <strong>{title}</strong><span>{earned?'Đã đạt':'Chưa đạt'}</span>
  </div>;
}
export function StudentOverview({profile,data,navigate,refresh}){
  const reduced=useReducedMotion();
  const [classCode,setClassCode]=useState(''),[joinMessage,setJoinMessage]=useState(''),[joining,setJoining]=useState(false);
  const classes=data.classes.filter(c=>c.students.includes(profile.id));
  async function joinClass(e){
    e.preventDefault();setJoining(true);setJoinMessage('');
    try{
      const group=await api('classes/join',{code:classCode,student:profile.id});
      await refresh();setClassCode('');setJoinMessage('Đã tham gia '+group.name+'.');
    }catch(error){setJoinMessage(error.message)}finally{setJoining(false)}
  }
  const assigned=data.assignments.filter(a=>a.students.includes(profile.id));
  const results=data.results.filter(r=>r.student===profile.id);
  const practice=data.practice.filter(p=>p.student===profile.id);
  const result=id=>results.find(r=>r.assignment===id);
  const progress=id=>data.progress.some(p=>p.assignment===id&&p.student===profile.id);
  const pending=assigned.filter(a=>!result(a.id));
  const ordered=[...pending,...assigned.filter(a=>result(a.id))].slice(0,4);
  const average=results.length?results.reduce((sum,r)=>sum+r.score/r.total*10,0)/results.length:null;
  const percent=assigned.length?Math.round((assigned.length-pending.length)/assigned.length*100):0;
  const topics=[...new Set(assigned.map(a=>a.topic))].map(topic=>{
    const items=assigned.filter(a=>a.topic===topic);
    return {topic,total:items.length,done:items.filter(a=>result(a.id)).length};
  });
  const feedback=results.filter(r=>typeof r.feedback==='string'&&r.feedback.trim());
  const go=path=>navigate('/app/'+path);
  const openTask=id=>navigate('/app/tasks?assignment='+id);
  const reveal={initial:reduced?false:{opacity:0,y:12},animate:{opacity:1,y:0},transition:{duration:.3}};
  return <div className="student-dashboard">
    <motion.div {...reveal}><VillageBanner name={profile.name}
      onContinue={()=>pending.length?openTask(pending[0].id):go('lab')}
      onShape={shape=>navigate('/app/lab?shape='+shape)}/></motion.div>
    <section className="overview-section student-class-join">
      <h2>Lớp học của em</h2>
      <p>{classes.length?classes.map(c=>c.name).join(' · '):'Em chưa tham gia lớp nào.'}</p>
      <form onSubmit={joinClass}>
        <label>Nhập mã lớp của giáo viên<input value={classCode} onChange={e=>setClassCode(e.target.value)} placeholder="Ví dụ: LOP4A001" required maxLength={50}/></label>
        <button disabled={joining} type="submit">Tham gia lớp</button>
      </form>
      {joinMessage&&<p role="status">{joinMessage}</p>}
    </section>
    <motion.div {...reveal} transition={{duration:.3,delay:reduced?0:.05}} className="overview-work-row">
      <Section title="Việc cần làm" action={assigned.length?'Xem tất cả':null} onAction={()=>go('tasks')}>
        {ordered.length?<div className="assignment-list">{ordered.map(a=>{
          const r=result(a.id),state=r?'Đã hoàn thành':progress(a.id)?'Đang làm':'Chưa làm';
          return <button key={a.id} className="assignment-row" onClick={()=>openTask(a.id)}>
            <span className="assignment-icon"><FileText size={22}/></span>
            <span className="assignment-info"><strong>{a.title}</strong><span><CalendarDays size={14}/> Hạn {due(a.deadline)}</span></span>
            <span className={'task-status '+(r?'done':progress(a.id)?'working':'new')}>{state}</span><ArrowRight className="row-arrow" size={18}/>
          </button>})}</div>:
          <div className="overview-empty tasks-empty"><span className="empty-icon"><ClipboardList size={27}/></span>
            <div><strong>Chưa có bài được giao</strong><p>Khi giáo viên giao bài, em sẽ thấy ở đây.</p></div>
            <button className="text-action" onClick={()=>go('lab')}>Khám phá hình học <ArrowRight size={16}/></button></div>}
      </Section>
      <Section title="Tiến trình của em"><div className="progress-summary">
        {assigned.length||practice.length?<><div className="progress-summary-top">
          <div className="progress-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="#E5DFD3" strokeWidth="6"/>
            <circle cx="32" cy="32" r="26" fill="none" stroke="#2E9E78" strokeWidth="6" strokeLinecap="round" strokeDasharray={2*Math.PI*26} strokeDashoffset={2*Math.PI*26*(1-percent/100)} transform="rotate(-90 32 32)"/></svg>
            <b><Count value={percent}/>%</b></div><div><strong>Hoàn thành</strong><p>{assigned.length?results.length+' / '+assigned.length+' bài':'Chưa có bài được giao'}</p></div></div>
          <div className="summary-metrics"><span>Điểm trung bình <b>{average===null?'Chưa có điểm':<Count value={average} decimal/>}</b></span>
            <span>Lượt luyện tập <b>{practice.length?<Count value={practice.length}/>:'Chưa luyện tập'}</b></span></div></>:
          <Empty icon={ChartNoAxesCombined} title="Bắt đầu hành trình">Làm bài để xem tiến trình của em.</Empty>}
      </div></Section>
    </motion.div>
    <motion.div {...reveal} transition={{duration:.3,delay:reduced?0:.1}}>
      <Section title="Khám phá 7 hình phẳng" action="Vào phòng hình học" onAction={()=>go('lab')}>
        <div className="shape-library">{shapes.map((s,i)=><button className="shape-library-card village-card" key={s.name}
          style={{'--shape-color':colors[i]}} onClick={()=>navigate('/app/lab?shape='+i)}>
          <VillageObjectArt index={i}/><span>{s.name}</span><small>{objectNames[i]}</small></button>)}</div>
      </Section>
    </motion.div>
    <motion.div {...reveal} transition={{duration:.3,delay:reduced?0:.15}}>
      <Section title="Bộ sưu tập huy hiệu"><div className="stamp-grid">
        <Stamp icon={BookCheck} title="Bài đầu tiên" earned={results.length>0}/>
        <Stamp icon={PenLine} title="Tay luyện tập" earned={practice.length>0}/>
        <Stamp icon={Medal} title="Kiên trì" earned={practice.length>=5}/>
        <Stamp icon={Target} title="Trọn nhiệm vụ" earned={assigned.length>0&&pending.length===0}/>
      </div></Section>
    </motion.div>
    <motion.div {...reveal} transition={{duration:.3,delay:reduced?0:.2}} className="overview-bottom">
      <Section title="Tiến độ theo chủ đề">
        <div className="topic-panel">{topics.length?topics.map(t=><div className="topic-row" key={t.topic}>
          <div><strong>{t.topic}</strong><span>{t.done} / {t.total} bài</span></div>
          <div className="topic-track"><div style={{width:t.done/t.total*100+'%'}}/></div></div>):
          <Empty icon={ChartNoAxesCombined} title="Hành trình đang chờ em">Hoàn thành bài tập để theo dõi từng chủ đề.</Empty>}</div>
      </Section>
      <Section title="Nhận xét của giáo viên"><div className="feedback-panel">
        {feedback.length?feedback.map((r,i)=><p key={i}>{r.feedback}</p>):
          <Empty icon={MessageSquareText} title="Chưa có nhận xét">Nhận xét của giáo viên sẽ xuất hiện tại đây.</Empty>}</div>
      </Section>
    </motion.div>
  </div>;
}
export function Celebration(){
  const [active,setActive]=useState(false),reduced=useReducedMotion();
  useEffect(()=>{if(reduced)return;let timer;
    const show=()=>{setActive(true);clearTimeout(timer);timer=setTimeout(()=>setActive(false),1400)};
    window.addEventListener('geomath:completed',show);return()=>{clearTimeout(timer);window.removeEventListener('geomath:completed',show)};
  },[reduced]);
  if(!active||reduced)return null;
  return <div className="geometry-confetti" aria-hidden="true">{Array.from({length:24},(_,i)=><i key={i}
    className={['confetti-triangle','confetti-square','confetti-circle'][i%3]}
    style={{left:(4+(i*37)%92)+'%',background:colors[i%colors.length],animationDelay:(i%5)*35+'ms','--drift':((i%2?1:-1)*(25+i*3))+'px','--turn':(i%2?280:-250)+'deg'}}/>)}</div>;
}
