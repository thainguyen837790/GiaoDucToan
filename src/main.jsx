import React,{useEffect,useState} from 'react';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/be-vietnam-pro/800.css';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Navigate,useNavigate,useLocation} from 'react-router-dom';
import {api,client,Head} from './shared';
import {StudentTasks} from './StudentTasks';
import {Practice} from './Practice';
import {flushPractice} from './practiceStorage';
import './practice.css';
import './tasks.css';
import {Calculator} from './Calculator';
import {Teacher,teacherTabs} from './Teacher';
import {motion,useReducedMotion} from 'framer-motion';
import {Shapes,Calculator as CalculatorIcon,ClipboardList,BookOpen,GraduationCap,LogOut,LayoutDashboard,UserRound} from 'lucide-react';
import {Button,Input,Card} from './components/ui';
import {Lab} from './Lab';
import {EntryPage} from './EntryPage';
import {StudentOverview,Celebration,GeometryMark} from './StudentOverview';
import '../style.css';
import './ui.css';
import './overview.css';
import './village.css';
import './lab.css';
import './calculator.css';

const nav=[['home','▦','Tổng quan'],['lab','◇','Khám phá hình học'],['calc','▦','Chu vi – diện tích'],['practice','✎','Luyện tập'],['tasks','▤','Bài tập của em'],['teacher','▣','Góc giáo viên']];
function Brand(){return <div className="brand"><div className="logo"><GeometryMark/></div><div>GeoMath AI<small>KHÁM PHÁ TOÁN HÌNH</small></div></div>}
function Admin({data,refresh}){
  const [name,setName]=useState(''),[role,setRole]=useState('student'),[message,setMessage]=useState('');
  async function create(e){e.preventDefault();try{await api('profiles',{name,role});await refresh();setName('');setMessage('Đã tạo hồ sơ.')}catch(e){setMessage(e.message)}}
  return <><Head title="Quản lý hệ thống" desc="Danh sách hồ sơ và nội dung học tập."/>
    <section className="card cardpad stack"><h3>Thêm hồ sơ demo</h3><form className="row" onSubmit={create}><Input value={name} onChange={e=>setName(e.target.value)} placeholder="Tên hồ sơ" required/>
      <select className="plainselect" value={role} onChange={e=>setRole(e.target.value)}><option value="student">Học sinh</option><option value="teacher">Giáo viên</option></select><Button>Tạo hồ sơ</Button></form>
      {message&&<p className="muted">{message}</p>}<div className="scroll"><table><thead><tr><th>Tên</th><th>Vai trò</th></tr></thead><tbody>{data.profiles.map(p=><tr key={p.id}><td>{p.name}</td><td>{p.role==='student'?'Học sinh':p.role==='teacher'?'Giáo viên':'Quản trị viên'}</td></tr>)}</tbody></table></div></section>
  </>;
}
const navIcons={home:LayoutDashboard,lab:Shapes,calc:CalculatorIcon,practice:BookOpen,tasks:ClipboardList,teacher:GraduationCap,admin:GraduationCap};
function App(){
  const navigate=useNavigate(),location=useLocation(),reduced=useReducedMotion();
  const [profile,setProfile]=useState(null),[data,setData]=useState(null),[error,setError]=useState('');
  const page=location.pathname.split('/')[2]||'lab';
  const requestedTeacherTab=new URLSearchParams(location.search).get('tab');
  const teacherTab=teacherTabs.some(([id])=>id===requestedTeacherTab)?requestedTeacherTab:'overview';
  function setTeacherTab(tab){navigate('/app/teacher'+(tab==='overview'?'':'?tab='+tab))}
  async function refresh(){const d=await api('state');setData(d);return d}
  useEffect(()=>{if(!profile)return;let alive=true;const load=()=>api('state').then(d=>{if(alive){setData(d);setError('')}}).catch(e=>{if(alive)setError(e.message)});
    load();const timer=setInterval(load,5000);return()=>{alive=false;clearInterval(timer)}},[profile]);
  useEffect(()=>{
    if(!profile)return;
    const sync=()=>{void flushPractice()};
    sync();const timer=setInterval(sync,20000);
    return()=>clearInterval(timer);
  },[profile]);
  function enter(p){setProfile(p);setData(null);setError('');navigate('/app/'+(p.role==='teacher'?'teacher':p.role==='admin'?'admin':'home'))}
  function logout(){setProfile(null);setData(null);navigate('/')}
  if(!profile)return <EntryPage onEnter={enter}/>;
  const links=nav.filter(([k])=>profile.role==='teacher'?k==='teacher':profile.role==='admin'?false:k!=='teacher');
  if(profile.role==='admin')links.push(['admin','▣','Quản lý hệ thống']);
  return <div className={'shell '+(profile.role==='student'?'student-shell ':'')+(profile.role==='student'&&page==='home'?'student-overview ':'')+(page==='lab'?'geometry-shell ':page==='calc'?'calculator-shell ':page==='practice'?'practice-shell ':page==='tasks'?'tasks-shell ':'')+(page==='teacher'?'teacher-shell ':'')+(page==='lab'&&new URLSearchParams(location.search).has('projection')?'projection-shell':'')}>
    <aside><Brand/><div><div className="navlabel">{profile.role==='teacher'?'KHU GIÁO VIÊN':'KHÔNG GIAN HỌC'}</div>
      {profile.role==='teacher'?<nav className="nav teacher-side-nav" aria-label="Góc giáo viên">{teacherTabs.map(([id,label,Icon])=><button key={id} className={page==='teacher'&&teacherTab===id?'active':''} onClick={()=>setTeacherTab(id)}><Icon size={20}/><span>{label}</span></button>)}</nav>:
      <nav className="nav">{links.map(([k,ic,l])=>{const Icon=navIcons[k];return <button key={k} className={page===k?'active':''} onClick={()=>navigate('/app/'+k)}><Icon size={20}/><span className="nav-full">{l}</span><span className="nav-short">{({home:'Tổng quan',lab:'Hình học',calc:'Tính toán',practice:'Luyện tập',tasks:'Bài tập'})[k]||l}</span></button>})}</nav>}</div>
    <div className="sidefoot"><BookOpen size={20}/><b>{profile.role==='teacher'?'Sổ chủ nhiệm':'Phòng học trực quan'}</b>{profile.role==='teacher'?'Quản lý lớp và bài tập.':'Khám phá hình học và luyện tập cùng GeoMath.'}</div></aside>
    <main><header><div className="crumb">{profile.role==='teacher'?'Khu giáo viên':'Không gian học'} / <b>{links.find(([k])=>k===page)?.[2]||'GeoMath'}</b></div><div className="profile"><span className="avatar">{profile.name[0]}</span><button className="tool profilename" onClick={()=>navigate('/app/profile')}><UserRound size={15}/> {profile.name}</button><button className="tool" onClick={logout}><LogOut size={15}/> Thoát</button></div></header>
      <div id="view">{error&&<div className="error">{error}</div>}
        <motion.div key={location.pathname} initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:.2}}>
        {page==='lab'&&new URLSearchParams(location.search).has('projection')&&<div className="projection-tools"><button onClick={()=>document.documentElement.requestFullscreen?.()}>Toàn màn hình</button><button onClick={()=>navigate('/app/teacher')}>Về Khu giáo viên</button></div>}
        <Routes><Route path="/app/home" element={data?<StudentOverview profile={profile} data={data} navigate={navigate} refresh={refresh}/>:<p>Đang tải…</p>}/>
          <Route path="/app/profile" element={<Profile profile={profile} onUpdate={setProfile} refresh={refresh}/>}/>
          <Route path="/app/lab"  element={profile.role==='teacher'&&!new URLSearchParams(location.search).has('projection')?<Navigate to="/app/teacher" replace/>:<Lab key={location.search} initialShape={Math.max(0,Math.min(6,Math.floor(Number(new URLSearchParams(location.search).get('shape'))||0)))}/>}/><Route path="/app/calc" element={profile.role==='teacher'?<Navigate to="/app/teacher" replace/>:<Calculator/>}/>
          <Route path="/app/practice" element={profile.role==='teacher'?<Navigate to="/app/teacher" replace/>:data?<Practice key={profile.id} profile={profile} data={data} refresh={refresh}/>:<p>Đang tải…</p>}/>
          <Route path="/app/tasks" element={data?<StudentTasks profile={profile} data={data} refresh={refresh} navigate={navigate} initialAssignment={new URLSearchParams(location.search).get('assignment')} onClear={()=>navigate('/app/tasks',{replace:true})}/>:<p>Đang tải…</p>}/>
          <Route path="/app/teacher" element={data?<Teacher data={data} refresh={refresh} profile={profile} navigate={navigate} tab={teacherTab} setTab={setTeacherTab}/>:<p>Đang tải…</p>}/>
          <Route path="/app/admin" element={data?<Admin data={data} refresh={refresh}/>:<p>Đang tải…</p>}/>
          <Route path="*" element={<Navigate to={'/app/'+links[0][0]} replace/>}/>
        </Routes></motion.div>
      </div></main>{profile.role==='student'&&<Celebration/>}</div>;
}
function Profile({profile,onUpdate,refresh}){
  const [name,setName]=useState(profile.name),[message,setMessage]=useState('');
  async function save(e){e.preventDefault();try{const p=(await client.patch('/profiles/'+profile.id,{name})).data;onUpdate(p);await refresh();setMessage('Đã cập nhật hồ sơ.')}catch(err){setMessage(err.response?.data?.error||'Không thể cập nhật hồ sơ.')}}
  return <><Head title="Hồ sơ cá nhân" desc="Thông tin hồ sơ đang sử dụng."/><form className="card cardpad stack" onSubmit={save}>
    <label className="field">Tên<Input required value={name} onChange={e=>setName(e.target.value)}/></label>
    <div className="muted">Vai trò · {profile.role==='student'?'Học sinh':profile.role==='teacher'?'Giáo viên':'Quản trị viên'}</div>
    <Button>Lưu thay đổi</Button>{message&&<p className="muted">{message}</p>}</form></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);


