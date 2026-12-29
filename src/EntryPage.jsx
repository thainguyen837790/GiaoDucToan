import React,{useState} from 'react';
import {GraduationCap,UserRound,BookOpen} from 'lucide-react';
import {api} from './shared';
import {EntryLandscape} from './EntryLandscape';
import {RegistrationDesign} from './RegistrationDesign';
import './entry.css';
export function EntryPage({onEnter}){
  const [mode,setMode]=useState('register'),[role,setRole]=useState('student'),[name,setName]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  function changeMode(value){setMode(value);setError('');if(role==='admin')setRole('student')}
  function changeRole(value){setRole(value);setError('');setName('')}
  async function enter(e){
    e.preventDefault();setBusy(true);setError('');
    try{onEnter(await api(mode==='login'?'login':'profiles',{name:name.trim(),role}))}
    catch(err){setError(err.message)}finally{setBusy(false)}
  }
  async function demo(r){
    setBusy(true);setError('');
    try{onEnter(await api('login',{name:r==='student'?'Minh Anh':'Giáo viên',role:r}))}
    catch(err){setError(err.message)}finally{setBusy(false)}
  }
  if(mode==='register') return <RegistrationDesign onLogin={()=>changeMode('login')}/>;
  return <div className="entry-page">
    <section className="entry-illustration">
      <div className="entry-logo"><div className="brand"><div className="logo">
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 31 17 8l13 23z" fill="#f4b740"/><circle cx="27" cy="16" r="8" fill="#f26b4e"/></svg>
      </div><div>GeoMath AI<small>Khám phá Toán hình</small></div></div></div>
      <div className="entry-quote"><span className="entry-quote-mark" aria-hidden="true">“</span>
        <blockquote>“Học hỏi là một việc phải tiếp tục suốt đời.”</blockquote>
        <p>Chủ tịch Hồ Chí Minh, <time dateTime="1956-07-21">21/7/1956</time></p>
      </div>
      <div className="entry-landscape"><EntryLandscape/></div>
    </section>
    <section className="entry-panel">
      <div className="entry-panel-inner">
        <h1>{mode==='login'?'Chào em!':'Đăng ký hồ sơ'}</h1>
        <p className="entry-intro">{role==='teacher'?'Đăng nhập để vào khu giáo viên.':'Đăng nhập để cùng khám phá hình học.'}</p>
        <div className="entry-switch" aria-label="Chế độ hồ sơ">
          {[['login','Đăng nhập'],['register','Đăng ký']].map(([v,n])=><button key={v} className={mode===v?'selected':''} onClick={()=>changeMode(v)}>{n}</button>)}
        </div>
        <div className="entry-roles">
          {[['student','Em là học sinh',BookOpen],['teacher','Tôi là giáo viên',GraduationCap]].map(([v,n,Icon])=><button key={v} className={role===v?'selected':''} onClick={()=>changeRole(v)}><Icon size={20}/>{n}</button>)}
        </div>
        <form className="entry-fields" onSubmit={enter}>
          <label>{mode==='register'?'Họ tên hồ sơ':'Tên đăng nhập'}<span className="entry-input"><UserRound size={19}/>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder={mode==='register'?'Nhập họ tên':'Ví dụ: minhanh4a'} required maxLength={100}/></span></label>
          <label className="entry-password-label">Mật khẩu
            <input className="entry-password" type="password" placeholder="Chưa hỗ trợ trong bản demo" disabled/>
          </label>
          <button type="button" className="entry-visibility" disabled>Hiện mật khẩu</button>
          {error&&<p className="entry-error" role="alert">{error}</p>}
          <button className="entry-submit" disabled={busy}>{mode==='login'?'Vào lớp học':'Tạo hồ sơ'}</button>
        </form>
        <details className="entry-demo"><summary>Trải nghiệm bằng hồ sơ mẫu</summary><div>
          <button disabled={busy} onClick={()=>demo('student')}>Học sinh mẫu</button>
          <button disabled={busy} onClick={()=>demo('teacher')}>Giáo viên mẫu</button></div>
        {mode==='login'&&<button className="entry-admin" onClick={()=>changeRole(role==='admin'?'student':'admin')}>{role==='admin'?'Trở về chọn vai trò':'Dùng hồ sơ quản trị demo'}</button>}
        {role==='admin'&&<p className="entry-intro">Đang chọn hồ sơ quản trị demo.</p>}
        <p className="entry-note">Bản demo dùng tên hồ sơ, chưa xác thực mật khẩu. Chỉ dùng dữ liệu mẫu.</p></details>
      </div>
    </section>
  </div>;
}
