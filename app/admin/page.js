'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminApp from '@/components/AdminApp';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [state, setState] = useState('checking');

  useEffect(() => {
    let alive = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(async (r) => ({ ok: r.ok, data: r.ok ? await r.json() : null }))
      .then(({ ok, data }) => {
        if (!alive) return;
        if (ok && data?.user) {
          setUser(data.user);
          setState('ready');
        } else {
          router.replace('/admin/login');
        }
      })
      .catch(() => { if (alive) setState('error'); });
    return () => { alive = false; };
  }, [router]);

  async function logout() {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    router.replace('/admin/login');
  }

  if (state === 'error') {
    return (
      <div className="adm-loading">
        <div>
          <p>后台服务暂时无法连接，请检查服务是否运行。</p>
          <button className="adm-btn" style={{ marginTop: 14 }} onClick={() => window.location.reload()}>重试</button>
        </div>
      </div>
    );
  }

  if (!user || state !== 'ready') {
    return (
      <div className="adm-loading">
        <div className="adm-spinner" aria-hidden="true" />
        正在验证登录状态…
      </div>
    );
  }

  return <AdminApp user={user} onLogout={logout} />;
}
