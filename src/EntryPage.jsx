import React, { useState } from 'react';
import { GraduationCap, UserRound, BookOpen, Eye, EyeOff } from 'lucide-react';
import { api } from './shared';
import { EntryLandscape } from './EntryLandscape';
import './entry.css';

export function EntryPage({ onEnter }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [notice, setNotice] = useState('');

  function changeMode(value) {
    setMode(value);
    setError('');
    setNotice('');
    setVisible(false);
    setName('');
    setPassword('');
    if (role === 'admin') setRole('student');
  }

  function changeRole(value) {
    setRole(value);
    setError('');
    setNotice('');
    setName('');
    setPassword('');
    setVisible(false);
  }

  // Gửi đăng ký thật
  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    const formData = new FormData(e.currentTarget);
    const payload = {
      role,
      fullName: formData.get('fullName'),
      username: formData.get('username'),
      email: formData.get('email'),
      classCode: formData.get('classCode'),
      password: formData.get('password'),
      confirm: formData.get('confirm'),
    };

    if (payload.password !== payload.confirm) {
      setError('Mật khẩu nhập lại chưa khớp.');
      return;
    }

    setBusy(true);
    try {
      const res = await api('auth/register', payload);
      if (res.token) localStorage.setItem('geomath_token', res.token);
      setNotice('Đăng ký thành công! Đang vào lớp học...');
      onEnter(res.user);
    } catch (err) {
      setError(err.message || 'Đăng ký thất bại.');
    } finally {
      setBusy(false);
    }
  }

  // Gửi đăng nhập thật
  async function enter(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api('auth/login', {
        identifier: name.trim(),
        password,
        role,
      });
      if (res.token) localStorage.setItem('geomath_token', res.token);
      onEnter(res.user);
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại.');
    } finally {
      setBusy(false);
    }
  }

  // Giữ nguyên đăng nhập mẫu (demo)
  async function demo(r) {
    setBusy(true);
    setError('');
    try {
      onEnter(await api('login', { name: r === 'student' ? 'Minh Anh' : 'Giáo viên', role: r }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="entry-page">
      <section className="entry-illustration">
        <div className="entry-logo">
          <div className="brand">
            <div className="logo">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M5 31 17 8l13 23z" fill="#f4b740" />
                <circle cx="27" cy="16" r="8" fill="#f26b4e" />
              </svg>
            </div>
            <div>
              GeoMath AI<small>Khám phá Toán hình</small>
            </div>
          </div>
        </div>
        <div className="entry-quote">
          <span className="entry-quote-mark" aria-hidden="true">“</span>
          <blockquote>“Học hỏi là một việc phải tiếp tục suốt đời.”</blockquote>
          <p>
            Chủ tịch Hồ Chí Minh, <time dateTime="1956-07-21">21/7/1956</time>
          </p>
        </div>
        <div className="entry-landscape">
          <EntryLandscape />
        </div>
      </section>

      <section className="entry-panel">
        <div className="entry-panel-inner">
          <h1>{mode === 'login' ? 'Chào em!' : 'Tạo tài khoản'}</h1>
          <p className="entry-intro">
            {mode === 'register'
              ? 'Điền thông tin để tạo hồ sơ GeoMath AI.'
              : role === 'teacher'
              ? 'Đăng nhập để vào khu giáo viên.'
              : 'Đăng nhập để cùng khám phá hình học.'}
          </p>

          <div className="entry-switch" aria-label="Chế độ hồ sơ">
            {[['login', 'Đăng nhập'], ['register', 'Đăng ký']].map(([v, n]) => (
              <button key={v} className={mode === v ? 'selected' : ''} onClick={() => changeMode(v)}>
                {n}
              </button>
            ))}
          </div>

          <div className="entry-roles">
            {[
              ['student', 'Em là học sinh', BookOpen],
              ['teacher', 'Tôi là giáo viên', GraduationCap],
            ].map(([v, n, Icon]) => (
              <button key={v} className={role === v ? 'selected' : ''} onClick={() => changeRole(v)}>
                <Icon size={20} />
                {n}
              </button>
            ))}
          </div>

          {mode === 'register' ? (
            <form key={role} className="entry-fields registration-entry-fields" onSubmit={handleRegister}>
              <label>
                Họ và tên
                <span className="entry-input">
                  <input name="fullName" placeholder="Nhập họ và tên" autoComplete="name" required maxLength={100} />
                </span>
              </label>

              {role === 'student' ? (
                <>
                  <label>
                    Tên đăng nhập
                    <span className="entry-input">
                      <input name="username" placeholder="Nhập tên đăng nhập" autoComplete="username" required maxLength={100} />
                    </span>
                  </label>
                  <label>
                    Mã lớp
                    <span className="entry-input">
                      <input name="classCode" placeholder="Nhập mã lớp giáo viên cung cấp" required maxLength={50} />
                    </span>
                  </label>
                </>
              ) : (
                <label>
                  Email
                  <span className="entry-input">
                    <input name="email" type="email" placeholder="Nhập địa chỉ email" autoComplete="email" required />
                  </span>
                </label>
              )}

              <label>
                Mật khẩu
                <input
                  className="entry-password"
                  name="password"
                  type={visible ? 'text' : 'password'}
                  placeholder="Nhập mật khẩu (ít nhất 6 ký tự)"
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
              </label>
              <label>
                Nhập lại mật khẩu
                <input
                  className="entry-password"
                  name="confirm"
                  type={visible ? 'text' : 'password'}
                  placeholder="Nhập lại mật khẩu"
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
              </label>
              <button type="button" className="entry-visibility" onClick={() => setVisible((v) => !v)}>
                {visible ? <EyeOff size={16} /> : <Eye size={16} />} {visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              </button>

              {role === 'teacher' && <p className="entry-intro">Hồ sơ giáo viên cần được duyệt trước khi sử dụng.</p>}
              {error && <p className="entry-error" role="alert">{error}</p>}
              {notice && <p className="entry-note" role="status">{notice}</p>}
              <button className="entry-submit" type="submit" disabled={busy}>
                {busy ? 'Đang tạo...' : 'Đăng ký'}
              </button>
            </form>
          ) : (
            <form className="entry-fields" onSubmit={enter}>
              <label>
                {role === 'teacher' ? 'Email' : 'Tên đăng nhập'}
                <span className="entry-input">
                  <UserRound size={19} />
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={role === 'teacher' ? 'Nhập email giáo viên' : 'Ví dụ: minhanh4a'}
                    required
                    maxLength={100}
                  />
                </span>
              </label>
              <label className="entry-password-label">
                Mật khẩu
                <input
                  className="entry-password"
                  type={visible ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  autoComplete="current-password"
                  required
                />
              </label>
              <button type="button" className="entry-visibility" onClick={() => setVisible((v) => !v)}>
                {visible ? <EyeOff size={16} /> : <Eye size={16} />} {visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              </button>
              {error && <p className="entry-error" role="alert">{error}</p>}
              <button className="entry-submit" disabled={busy}>
                {busy ? 'Đang vào...' : 'Vào lớp học'}
              </button>
            </form>
          )}

          {mode === 'login' && (
            <details className="entry-demo">
              <summary>Trải nghiệm bằng hồ sơ mẫu</summary>
              <div>
                <button disabled={busy} onClick={() => demo('student')}>Học sinh mẫu</button>
                <button disabled={busy} onClick={() => demo('teacher')}>Giáo viên mẫu</button>
              </div>
              <button className="entry-admin" onClick={() => changeRole(role === 'admin' ? 'student' : 'admin')}>
                {role === 'admin' ? 'Trở về chọn vai trò' : 'Dùng hồ sơ quản trị demo'}
              </button>
              {role === 'admin' && <p className="entry-intro">Đang chọn hồ sơ quản trị demo.</p>}
              <p className="entry-note">Bản demo dùng tên hồ sơ, chưa xác thực mật khẩu. Chỉ dùng dữ liệu mẫu.</p>
            </details>
          )}
        </div>
      </section>
    </div>
  );
}