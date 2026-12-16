'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import BrandMark from '@/components/BrandMark';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive) return;
        if (data?.user) router.replace('/admin');
        else setChecking(false);
      })
      .catch(() => { if (alive) setChecking(false); });
    return () => { alive = false; };
  }, [router]);

  async function onSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || '登录失败，请稍后重试');
        setSubmitting(false);
        return;
      }
      router.replace('/admin');
    } catch {
      setError('网络异常，请检查服务是否正常运行');
      setSubmitting(false);
    }
  }

  return (
    <div className="adm-login">
      <section className="adm-login__brand">
        <div className="adm-login__logo">
          <BrandMark />
          <span>项目数字展厅<span style={{ display: 'block', marginTop: 2, fontSize: 10, fontWeight: 400, letterSpacing: '.08em', color: 'rgba(201,164,92,.85)' }}>后台管理</span></span>
        </div>
        <div className="adm-login__copy">
          <span className="eyebrow"><i aria-hidden="true" />ADMIN CONSOLE</span>
          <h1>把研究过程，<br />变成可持续更新的<br /><em>数字档案</em></h1>
          <p>登录后可管理项目历程、科研成果、团队成员、媒体资料与站点内容。所有修改写入数据库，并即时反映到公开页面。</p>
        </div>
        <div className="adm-login__foot">大学生科技创新研究项目 · 项目数字展厅</div>
      </section>

      <section className="adm-login__panel">
        <div className="adm-login__card">
          <span className="eyebrow" style={{ color: 'var(--gold-700)' }}><i aria-hidden="true" />ADMIN / 后台入口</span>
          <h2>管理员登录</h2>
          <p>请使用项目组配置的管理员账号登录。连续多次输入错误将被暂时限制登录。</p>
          <div className="adm-login__notice">
            <strong>安全提示</strong>
            本系统采用服务端会话与密码哈希存储。首次部署后请尽快通过服务器脚本修改默认密码，不要使用弱密码。
          </div>

          {checking ? (
            <p style={{ fontSize: 12, color: 'var(--text-400)' }}>正在检查登录状态…</p>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              {error && <div className="adm-login__error" role="alert">{error}</div>}
              <div className="adm-field" style={{ marginBottom: 14 }}>
                <label htmlFor="adm-user">管理员账号</label>
                <input
                  id="adm-user"
                  className="adm-input"
                  type="text"
                  autoComplete="username"
                  placeholder="请输入管理员账号"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="adm-field" style={{ marginBottom: 18 }}>
                <label htmlFor="adm-pass">密码</label>
                <div className="adm-pw">
                  <input
                    id="adm-pass"
                    className="adm-input"
                    type={show ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="请输入密码"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? '隐藏密码' : '显示密码'}>
                    {show ? '隐藏' : '显示'}
                  </button>
                </div>
              </div>
              <button className="adm-btn adm-btn--primary" type="submit" disabled={submitting} style={{ width: '100%', padding: '11px 16px' }}>
                {submitting ? '正在登录…' : '进入后台 →'}
              </button>
            </form>
          )}

          <Link className="adm-login__back" href="/">← 返回项目首页</Link>
        </div>
      </section>
    </div>
  );
}
