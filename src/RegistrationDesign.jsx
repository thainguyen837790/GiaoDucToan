import React, {useState} from 'react';
import './registration.css';

function GeometryPlate(){
  return <svg className="geometry-plate" viewBox="0 0 420 360" role="img" aria-label="Bản vẽ hình học gồm đường tròn, tam giác, hình vuông và hình thoi">
    <g fill="none" stroke="currentColor">
      <g opacity=".35" strokeWidth=".8">
        <path d="M32 180H388M210 12V348M65 35L355 325M65 325L355 35" strokeDasharray="4 5"/>
        <rect x="54" y="24" width="312" height="312"/>
      </g>
      <circle cx="210" cy="180" r="134" strokeWidth="1.5"/>
      <circle cx="210" cy="180" r="106" strokeWidth=".8"/>
      <g className="degree-ring">
        {Array.from({length:72},(_,i)=><line key={i} x1="210" y1="46" x2="210" y2={i%3===0?58:52} transform={'rotate('+i*5+' 210 180)'} strokeWidth={i%3===0?1.3:.7}/>)}
      </g>
      <path d="M210 74L301 233H119Z" strokeWidth="1.7"/>
      <rect x="150" y="120" width="120" height="120" strokeWidth="1.3"/>
      <path d="M210 112L255 180 210 248 165 180Z" strokeWidth="1.4"/>
      <g fill="currentColor" stroke="none">
        {[[210,180],[210,74],[301,233],[119,233],[76,180],[344,180]].map(([x,y])=><circle key={x+','+y} cx={x} cy={y} r="2.6"/>)}
      </g>
    </g>
  </svg>;
}

export function RegistrationDesign({onLogin}){
  const [role,setRole]=useState('student');
  const [notice,setNotice]=useState('');
  function submit(e){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    if(data.get('password')!==data.get('confirm')){
      setNotice('Mật khẩu nhập lại chưa khớp.');
      return;
    }
    setNotice('Biểu mẫu giao diện đã hoàn tất. Chức năng tạo tài khoản chưa được kết nối.');
  }
  return <main className="registration-book">
    <section className="book-cover">
      <div className="book-frame">
        <div className="book-brand">GeoMath <span>AI</span></div>
        <GeometryPlate/>
        <div className="book-quotation">
          <blockquote>“Học hỏi là một việc phải tiếp tục suốt đời.”</blockquote>
          <p>Chủ tịch Hồ Chí Minh, ngày 21/7/1956</p>
        </div>
      </div>
    </section>
    <section className="registration-panel">
      <div className="registration-inner">
        <h1>Tạo tài khoản</h1>
        <div className="registration-roles" aria-label="Vai trò">
          {[['student','Học sinh'],['teacher','Giáo viên']].map(([value,label])=><button type="button" key={value} aria-pressed={role===value} onClick={()=>{setRole(value);setNotice('')}}>{label}</button>)}
        </div>
        <form key={role} onSubmit={submit} className="registration-form">
          <label>Họ tên<input name="fullName" placeholder="Nhập họ tên" required autoComplete="name"/></label>
          {role==='student'?<>
            <label>Tên đăng nhập<input name="username" placeholder="Nhập tên đăng nhập" required autoComplete="username"/></label>
            <label>Mã lớp<input name="classCode" placeholder="Nhập mã lớp giáo viên cung cấp" required/></label>
          </>:<label>Email<input name="email" type="email" placeholder="Nhập địa chỉ email" required autoComplete="email"/></label>}
          <label>Mật khẩu<input name="password" type="password" placeholder="Nhập mật khẩu" required autoComplete="new-password"/></label>
          <label>Nhập lại mật khẩu<input name="confirm" type="password" placeholder="Nhập lại mật khẩu" required autoComplete="new-password"/></label>
          {role==='teacher'&&<p className="registration-hint">Tài khoản giáo viên cần được duyệt.</p>}
          {notice&&<p className="registration-notice" role="alert">{notice}</p>}
          <button className="registration-submit" type="submit">Đăng ký</button>
        </form>
        <p className="registration-login">Đã có tài khoản? <button type="button" onClick={onLogin}>Đăng nhập</button></p>
      </div>
    </section>
  </main>;
}
